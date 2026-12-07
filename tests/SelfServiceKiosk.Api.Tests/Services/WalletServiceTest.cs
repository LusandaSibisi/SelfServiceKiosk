using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using Moq;
using SelfServiceKiosk.Api.DTOs.Wallet;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;
using SelfServiceKiosk.Api.Services;
using Xunit;

namespace SelfServiceKiosk.Tests.Services
{
    public class WalletServiceTests
    {
        private readonly Mock<IWalletRepository> _repositoryMock;
        private readonly Mock<ILogger<WalletService>> _loggerMock;
        private readonly WalletService _service;

        public WalletServiceTests()
        {
            _repositoryMock = new Mock<IWalletRepository>();
            _loggerMock = new Mock<ILogger<WalletService>>();
            _service = new WalletService(_repositoryMock.Object, _loggerMock.Object);
        }

        [Fact]
        public async Task GetBalance_ReturnsCorrectAmount()
        {
            _repositoryMock.Setup(r => r.GetBalanceAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(250m);

            var result = await _service.GetBalanceAsync(1);

            Assert.Equal(250m, result.Balance);
        }

        [Fact]
        public async Task TopUp_AddsFundsCorrectly()
        {
            _repositoryMock.Setup(r => r.GetBalanceAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(100m);

            var request = new TopUpRequestDto { Amount = 50m };
            var result = await _service.TopUpAsync(1, request);

            Assert.Equal(150m, result.Balance);
            _repositoryMock.Verify(r => r.AddTransactionAsync(It.IsAny<Transaction>(), It.IsAny<CancellationToken>()), Times.Once);
        }

        [Fact]
        public async Task GetTransactions_ReturnsPagedList()
        {
            var transactions = new List<Transaction> { new Transaction { TransactionId = 1, TransactionAmount = 50 } };
            _repositoryMock.Setup(r => r.GetTransactionsAsync(1, 1, 10, It.IsAny<CancellationToken>()))
                           .ReturnsAsync((transactions, 1));

            var (items, total) = await _service.GetTransactionsAsync(1, 1, 10);

            Assert.Single(items);
            Assert.Equal(1, total);
        }
    }
}
