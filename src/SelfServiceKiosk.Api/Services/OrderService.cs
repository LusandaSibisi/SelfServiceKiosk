using Microsoft.Extensions.Logging;
using SelfServiceKiosk.Api.DTOs;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Services
{
    public class OrderService : IOrderService
    {
        private readonly IOrderRepository _repository;
        private readonly ILogger<OrderService> _logger;

        public OrderService(IOrderRepository repository, ILogger<OrderService> logger)
        {
            _repository = repository;
            _logger = logger;
        }

        public async Task<List<OrderDto>> GetMyOrdersAsync(int userId, CancellationToken cancellationToken = default)
        {
            var orders = await _repository.GetUserOrdersAsync(userId, cancellationToken);
            return orders.Select(MapToDto).ToList();
        }

        public async Task<PagedResult<OrderDto>> GetAllOrdersAsync(int page, int pageSize, string? statusFilter, CancellationToken cancellationToken = default)
        {
            if (page < 1) page = 1;
            if (pageSize < 1) pageSize = 10;
            if (pageSize > 100) pageSize = 100;

            var (orders, totalCount) = await _repository.GetAllOrdersAsync(page, pageSize, statusFilter, cancellationToken);

            return new PagedResult<OrderDto>
            {
                Items = orders.Select(MapToDto).ToList(),
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize
            };
        }

        // Allows a normal user to cancel their own order
        public async Task<OrderDto> CancelOrderAsync(int userId, int orderId, CancellationToken cancellationToken = default)
        {
            var order = await _repository.GetOrderByIdAsync(orderId, cancellationToken);
            if (order == null) throw new ArgumentException("Order not found.");

            // Security check: Ensure the user actually owns this order
            if (order.UserId != userId)
                throw new ArgumentException("You do not have permission to cancel this order.");

            // Re-use the existing status update logic (which handles the refund and stock)
            return await UpdateOrderStatusAsync(orderId, "Cancelled", cancellationToken);
        }

        public async Task<OrderDetailsDto> GetOrderDetailsAsync(int userId, int orderId, CancellationToken cancellationToken = default)
        {
            var order = await _repository.GetOrderByIdAsync(orderId, cancellationToken);

            if (order == null)
                throw new ArgumentException("Order not found.");

            // Security: Ensure the user owns the order
            if (order.UserId != userId)
                throw new ArgumentException("You do not have permission to view this order.");

            return new OrderDetailsDto
            {
                OrderId = order.OrderId,
                OrderDateUtc = order.OrderDateUtc,
                TotalAmount = order.TotalAmount,
                Status = order.Status,
                FulfilmentType = order.FulfilmentType,
                DeliveryAddress = order.DeliveryAddress,

                // Calculate Subtotal and Delivery Fee
                Subtotal = order.OrderItems.Sum(i => i.LineTotal),
                DeliveryFee = order.TotalAmount - order.OrderItems.Sum(i => i.LineTotal),

                Items = order.OrderItems.Select(i => new OrderItemDto
                {
                    ProductId = i.ProductId,
                    ProductName = i.Product?.Name ?? "Unknown Item",
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice,
                    LineTotal = i.LineTotal
                }).ToList()
            };
        }

        public async Task<OrderDto> UpdateOrderStatusAsync(int orderId, string newStatus, CancellationToken cancellationToken = default)
        {
            var order = await _repository.GetOrderByIdAsync(orderId, cancellationToken);
            if (order == null) throw new ArgumentException("Order not found.");

            ValidateTransition(order, newStatus);

            if (newStatus.Equals("Cancelled", StringComparison.OrdinalIgnoreCase))
            {
                using var transaction = await _repository.BeginTransactionAsync(cancellationToken);
                try
                {
                    order.Status = "Cancelled";

                    _repository.AddTransaction(new Transaction
                    {
                        UserId = order.UserId,
                        TransactionAmount = order.TotalAmount,
                        TransactionType = "Credit",
                        Reference = $"Refund for Cancelled Order #{order.OrderId}",
                        Timestamp = DateTime.UtcNow,
                        BalanceAfterTransaction = 0 // Note: If you want exact balance history, you would fetch the current balance here + TotalAmount
                    });

                    foreach (var item in order.OrderItems)
                    {
                        item.Product.StockQuantity += item.Quantity;
                    }

                    await _repository.SaveChangesAsync(cancellationToken);
                    await transaction.CommitAsync(cancellationToken);

                    _logger.LogInformation("Order Cancelled & Refunded. OrderId: {OrderId}, Amount: {Amount}", order.OrderId, order.TotalAmount);
                }
                catch (Exception)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    throw;
                }
            }
            else
            {
                order.Status = newStatus;
                await _repository.SaveChangesAsync(cancellationToken);
                _logger.LogInformation("Order Status Updated. OrderId: {OrderId}, NewStatus: {Status}", order.OrderId, newStatus);
            }

            return MapToDto(order);
        }

        private void ValidateTransition(Order order, string newStatus)
        {
            var current = order.Status;
            newStatus = newStatus.Trim();
            bool isDelivery = order.FulfilmentType.Equals("Delivery", StringComparison.OrdinalIgnoreCase);

            if (newStatus.Equals("Cancelled", StringComparison.OrdinalIgnoreCase))
            {
                if (current != "Placed")
                    throw new ArgumentException($"Cannot cancel an order that is already '{current}'. Cancellation is only allowed from 'Placed'.");
                return;
            }

            if (current == "Placed")
            {
                if (isDelivery && newStatus != "Out for delivery")
                    throw new ArgumentException($"A delivery order must move to 'Out for delivery' first.");

                if (!isDelivery && newStatus != "Ready for collection")
                    throw new ArgumentException($"A collection order must move to 'Ready for collection' first.");
            }
            else if (current == "Out for delivery" || current == "Ready for collection")
            {
                if (newStatus != "Completed")
                    throw new ArgumentException($"Order must move to 'Completed' from '{current}'.");
            }
            else
            {
                throw new ArgumentException($"Invalid transition from '{current}' to '{newStatus}'.");
            }
        }

        private OrderDto MapToDto(Order order)
        {
            var dto = new OrderDto
            {
                OrderId = order.OrderId,
                UserId = order.UserId,
                OrderDateUtc = order.OrderDateUtc,
                TotalAmount = order.TotalAmount,
                Status = order.Status,
                FulfilmentType = order.FulfilmentType
            };

            // Calculate valid next statuses for the frontend buttons
            if (order.Status == "Placed")
            {
                dto.ValidNextStatuses.Add("Cancelled");
                dto.ValidNextStatuses.Add(order.FulfilmentType.Equals("Delivery", StringComparison.OrdinalIgnoreCase) ? "Out for delivery" : "Ready for collection");
            }
            else if (order.Status == "Out for delivery" || order.Status == "Ready for collection")
            {
                dto.ValidNextStatuses.Add("Completed");
            }

            return dto;
        }
    }
}
