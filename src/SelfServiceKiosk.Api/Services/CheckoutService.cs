using Microsoft.Extensions.Logging;
using SelfServiceKiosk.Api.DTOs;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Services;

public class CheckoutService : ICheckoutService
{
    private readonly ICheckoutRepository _repository;
    private readonly ILogger<CheckoutService> _logger;
    private const decimal DeliveryFeeAmount = 30.00m;

    // Inject ILogger
    public CheckoutService(ICheckoutRepository repository, ILogger<CheckoutService> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    public async Task<CheckoutResponseDto> PreviewCheckoutAsync(int userId, CheckoutRequestDto request, CancellationToken cancellationToken = default)
    {
        ValidateRequest(request);

        var cartItems = await _repository.GetCartItemsForCheckoutAsync(userId, cancellationToken);
        if (!cartItems.Any()) throw new ArgumentException("Cart is empty.");

        decimal subtotal = cartItems.Sum(item => item.Product.Price * item.Quantity);
        decimal deliveryFee = request.FulfilmentType.Equals("Delivery", StringComparison.OrdinalIgnoreCase) ? DeliveryFeeAmount : 0m;

        return new CheckoutResponseDto
        {
            FulfilmentType = request.FulfilmentType,
            Subtotal = subtotal,
            DeliveryFee = deliveryFee,
            TotalAmount = subtotal + deliveryFee
        };
    }

    public async Task<CheckoutResponseDto> ProcessCheckoutAsync(int userId, CheckoutRequestDto request, CancellationToken cancellationToken = default)
    {
        ValidateRequest(request);

        // 1. Begin Transaction
        using var transaction = await _repository.BeginTransactionAsync(cancellationToken);

        try
        {
            var user = await _repository.GetUserByIdAsync(userId, cancellationToken);
            var currentBalance = await _repository.GetWalletBalanceAsync(userId, cancellationToken);
            var cartItems = await _repository.GetCartItemsForCheckoutAsync(userId, cancellationToken);

            if (user == null) throw new ArgumentException("User not found.");
            if (!cartItems.Any()) throw new ArgumentException("Cart is empty.");

            // 2. Validate Stock & Active Status
            foreach (var item in cartItems)
            {
                if (!item.Product.IsActive)
                    throw new ArgumentException($"Product '{item.Product.Name}' is no longer available.");

                if (item.Product.StockQuantity < item.Quantity)
                    throw new ArgumentException($"Insufficient stock for {item.Product.Name}. Requested {item.Quantity}, available {item.Product.StockQuantity}.");
            }

            // 3. Calculate Totals (using CURRENT prices, not cart prices)
            decimal subtotal = cartItems.Sum(item => item.Product.Price * item.Quantity);
            decimal deliveryFee = request.FulfilmentType.Equals("Delivery", StringComparison.OrdinalIgnoreCase) ? DeliveryFeeAmount : 0m;
            decimal total = subtotal + deliveryFee;

            // 4. Validate Wallet Balance
            if (currentBalance < total)
                throw new ArgumentException($"Insufficient wallet balance. Required R{total:F2}, available R{currentBalance:F2}.");

            // 5. Create Order
            var order = new Order
            {
                UserId = userId,
                Status = "Placed",
                FulfilmentType = request.FulfilmentType,
                DeliveryAddress = request.FulfilmentType.Equals("Delivery", StringComparison.OrdinalIgnoreCase)
                    ? request.DeliveryAddress
                    : null,
                TotalAmount = total,
                OrderDateUtc = DateTime.UtcNow,
                DeliveryTime = DateTime.UtcNow.AddHours(1)
            };

            // 6. Create Order Items & Decrement Stock
            foreach (var item in cartItems)
            {
                order.OrderItems.Add(new OrderItem
                {
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    UnitPrice = item.Product.Price, // Snapshot current price
                    LineTotal = item.Product.Price * item.Quantity
                });

                item.Product.StockQuantity -= item.Quantity;
            }

            _repository.AddOrder(order);

            // 7. Record Debit Transaction
            var newBalance = currentBalance - total;
            _repository.AddTransaction(new Transaction
            {
                UserId = userId,
                TransactionAmount = total,
                TransactionType = "Debit",
                Reference = $"Order #{order.OrderId}",
                BalanceAfterTransaction = newBalance,
                Timestamp = DateTime.UtcNow,
                Order = order
            });

            // 8. Clear Cart
            _repository.RemoveCartItems(cartItems);

            // 9. Commit (Single SaveChanges to rule them all)
            await _repository.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            // LOG SUCCESS (No PII)
            _logger.LogInformation(
                "Checkout successful. Outcome: {Outcome}, OrderId: {OrderId}, UserId: {UserId}, TotalAmount: {TotalAmount}",
                "Success", order.OrderId, userId, total);

            return new CheckoutResponseDto
            {
                OrderId = order.OrderId,
                Status = order.Status,
                FulfilmentType = order.FulfilmentType,
                Subtotal = subtotal,
                DeliveryFee = deliveryFee,
                TotalAmount = order.TotalAmount
            };
        }
        catch (Exception ex)
        {
            // LOG FAILURE (No PII)
            _logger.LogWarning(ex,
                "Checkout failed. Outcome: {Outcome}, UserId: {UserId}, Reason: {Reason}",
                "Failure", userId, ex.Message);

            await transaction.RollbackAsync(cancellationToken);
            throw;
        }
    }

    // =====================================================================
    // NEW METHOD: ASSISTED CHECKOUT (Admin acting on behalf of a User)
    // =====================================================================
    public async Task<CheckoutResponseDto> ProcessAdminCheckoutAsync(AdminCheckoutRequestDto request, CancellationToken cancellationToken = default)
    {
        ValidateAdminRequest(request);

        // 1. Begin Transaction
        using var transaction = await _repository.BeginTransactionAsync(cancellationToken);

        try
        {
            var user = await _repository.GetUserByIdAsync(request.TargetUserId, cancellationToken);
            if (user == null) throw new ArgumentException($"Target user with ID {request.TargetUserId} not found.");

            var currentBalance = await _repository.GetWalletBalanceAsync(request.TargetUserId, cancellationToken);

            // FETCH THE USER'S EXISTING CART
            var cartItems = await _repository.GetCartItemsForCheckoutAsync(request.TargetUserId, cancellationToken);
            if (!cartItems.Any()) throw new ArgumentException("The user's cart is empty. Please add items to their cart first.");

            // 2. Validate Stock & Active Status
            foreach (var item in cartItems)
            {
                if (!item.Product.IsActive)
                    throw new ArgumentException($"Product '{item.Product.Name}' is no longer available.");

                if (item.Product.StockQuantity < item.Quantity)
                    throw new ArgumentException($"Insufficient stock for {item.Product.Name}. Requested {item.Quantity}, available {item.Product.StockQuantity}.");
            }

            // 3. Calculate Totals
            decimal subtotal = cartItems.Sum(item => item.Product.Price * item.Quantity);
            decimal deliveryFee = request.FulfilmentType.Equals("Delivery", StringComparison.OrdinalIgnoreCase) ? DeliveryFeeAmount : 0m;
            decimal total = subtotal + deliveryFee;

            // 4. Validate Wallet Balance
            if (currentBalance < total)
                throw new ArgumentException($"Insufficient wallet balance for User #{request.TargetUserId}. Required R{total:F2}, available R{currentBalance:F2}.");

            // 5. Create Order
            var order = new Order
            {
                UserId = request.TargetUserId,
                Status = "Placed",
                FulfilmentType = request.FulfilmentType,
                DeliveryAddress = request.FulfilmentType.Equals("Delivery", StringComparison.OrdinalIgnoreCase)
                    ? request.DeliveryAddress
                    : null,
                TotalAmount = total,
                OrderDateUtc = DateTime.UtcNow,
                DeliveryTime = DateTime.UtcNow.AddHours(1)
            };

            // 6. Create Order Items & Decrement Stock
            foreach (var item in cartItems)
            {
                order.OrderItems.Add(new OrderItem
                {
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    UnitPrice = item.Product.Price,
                    LineTotal = item.Product.Price * item.Quantity
                });

                item.Product.StockQuantity -= item.Quantity;
            }

            _repository.AddOrder(order);

            // 7. Record Debit Transaction
            var newBalance = currentBalance - total;
            _repository.AddTransaction(new Transaction
            {
                UserId = request.TargetUserId,
                TransactionAmount = total,
                TransactionType = "Debit",
                Reference = $"Admin Assisted Order #{order.OrderId}",
                BalanceAfterTransaction = newBalance,
                Timestamp = DateTime.UtcNow,
                Order = order
            });

            // 8. Clear Cart
            _repository.RemoveCartItems(cartItems);

            // 9. Commit 
            await _repository.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            // LOG SUCCESS (No PII)
            _logger.LogInformation(
                "Admin Assisted Checkout successful. Outcome: {Outcome}, OrderId: {OrderId}, TargetUserId: {UserId}, TotalAmount: {TotalAmount}",
                "Success", order.OrderId, request.TargetUserId, total);

            return new CheckoutResponseDto
            {
                OrderId = order.OrderId,
                Status = order.Status,
                FulfilmentType = order.FulfilmentType,
                Subtotal = subtotal,
                DeliveryFee = deliveryFee,
                TotalAmount = order.TotalAmount
            };
        }
        catch (Exception ex)
        {
            // LOG FAILURE (No PII)
            _logger.LogWarning(ex,
                "Admin Assisted Checkout failed. Outcome: {Outcome}, TargetUserId: {UserId}, Reason: {Reason}",
                "Failure", request.TargetUserId, ex.Message);

            await transaction.RollbackAsync(cancellationToken);
            throw;
        }
    }

    private void ValidateRequest(CheckoutRequestDto request)
    {
        if (!request.FulfilmentType.Equals("Delivery", StringComparison.OrdinalIgnoreCase) &&
            !request.FulfilmentType.Equals("Collection", StringComparison.OrdinalIgnoreCase))
        {
            throw new ArgumentException("FulfilmentType must be 'Delivery' or 'Collection'.");
        }

        if (request.FulfilmentType.Equals("Delivery", StringComparison.OrdinalIgnoreCase) &&
            string.IsNullOrWhiteSpace(request.DeliveryAddress))
        {
            throw new ArgumentException("A delivery address is required for Delivery.");
        }
    }

    private void ValidateAdminRequest(AdminCheckoutRequestDto request)
    {
        if (!request.FulfilmentType.Equals("Delivery", StringComparison.OrdinalIgnoreCase) &&
            !request.FulfilmentType.Equals("Collection", StringComparison.OrdinalIgnoreCase))
        {
            throw new ArgumentException("FulfilmentType must be 'Delivery' or 'Collection'.");
        }

        if (request.FulfilmentType.Equals("Delivery", StringComparison.OrdinalIgnoreCase) &&
            string.IsNullOrWhiteSpace(request.DeliveryAddress))
        {
            throw new ArgumentException("A delivery address is required for Delivery.");
        }
    }
}
