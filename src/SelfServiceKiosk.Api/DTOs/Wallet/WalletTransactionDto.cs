namespace SelfServiceKiosk.Api.DTOs.Wallet;

public class WalletTransactionDto
{
    public int TransactionId { get; set; }
    public decimal Amount { get; set; }
    public string TransactionType { get; set; } = string.Empty;
    public string Reference { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
    public decimal BalanceAfterTransaction { get; set; }
}
