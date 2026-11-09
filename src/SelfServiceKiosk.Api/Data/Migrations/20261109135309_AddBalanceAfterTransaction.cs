using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SelfServiceKiosk.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddBalanceAfterTransaction : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "BalanceAfterTransaction",
                table: "Transaction",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BalanceAfterTransaction",
                table: "Transaction");
        }
    }
}
