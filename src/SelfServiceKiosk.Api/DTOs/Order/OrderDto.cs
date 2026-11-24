namespace SelfServiceKiosk.Api.DTOs
{
    public class OrderDto
    {
        public int OrderId { get; set; }
        public int UserId { get; set; }
        public DateTime OrderDateUtc { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = string.Empty;
        public string FulfilmentType { get; set; } = string.Empty;

        // This tells the frontend exactly which buttons to render for the Admin
        public List<string> ValidNextStatuses { get; set; } = new();
    }

    public class UpdateOrderStatusDto
    {
        public string NewStatus { get; set; } = string.Empty;
    }

    public class PagedResult<T>
    {
        public List<T> Items { get; set; } = new();
        public int TotalCount { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
    }
}
