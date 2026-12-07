using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using Moq;
using SelfServiceKiosk.Api.DTOs.AdminUsers;
using SelfServiceKiosk.Api.Exceptions;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;
using SelfServiceKiosk.Api.Services;
using Xunit;

namespace SelfServiceKiosk.Tests.Services
{
    public class AdminUserServiceTests
    {
        private readonly Mock<IUserRepository> _userRepositoryMock;
        private readonly Mock<IPasswordHasher<User>> _passwordHasherMock;
        private readonly Mock<ILogger<AdminUserService>> _loggerMock;
        private readonly AdminUserService _service;

        public AdminUserServiceTests()
        {
            _userRepositoryMock = new Mock<IUserRepository>();
            _passwordHasherMock = new Mock<IPasswordHasher<User>>();
            _loggerMock = new Mock<ILogger<AdminUserService>>();

            _service = new AdminUserService(
                _userRepositoryMock.Object,
                _passwordHasherMock.Object,
                _loggerMock.Object);
        }

        [Fact]
        public async Task DeactivateUser_Throws_WhenDeactivatingSelf()
        {
            // Act & Assert
            var ex = await Assert.ThrowsAsync<ArgumentException>(() =>
                _service.DeactivateUserAsync(targetUserId: 1, currentAdminId: 1));

            Assert.Contains("cannot deactivate their own account", ex.Message);
        }

        [Fact]
        public async Task DeactivateUser_Success_ChangesStatus()
        {
            // Arrange
            var user = new User { UserId = 2, IsActive = true };
            _userRepositoryMock.Setup(r => r.GetByIdAsync(2, It.IsAny<CancellationToken>())).ReturnsAsync(user);

            // Act
            var result = await _service.DeactivateUserAsync(targetUserId: 2, currentAdminId: 1);

            // Assert
            Assert.False(result.IsActive);
            _userRepositoryMock.Verify(r => r.UpdateAsync(It.IsAny<User>(), It.IsAny<CancellationToken>()), Times.Once);
        }

        [Fact]
        public async Task CreateAdmin_Throws_WhenEmailExists()
        {
            // Arrange
            var existingUser = new User { UserId = 1, Email = "test@test.com" };
            _userRepositoryMock.Setup(r => r.GetByEmailAsync("test@test.com", It.IsAny<CancellationToken>()))
                               .ReturnsAsync(existingUser);

            var request = new CreateAdminRequestDto { Email = "test@test.com" };

            // Act & Assert
            await Assert.ThrowsAsync<EmailAlreadyExistsException>(() =>
                _service.CreateAdminAsync(request));
        }

        [Fact]
        public async Task CreateAdmin_Success_HashesPasswordAndSaves()
        {
            // Arrange
            _userRepositoryMock.Setup(r => r.GetByEmailAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()))
                               .ReturnsAsync((User?)null);

            _passwordHasherMock.Setup(h => h.HashPassword(It.IsAny<User>(), It.IsAny<string>()))
                               .Returns("hashed_password_123");

            var request = new CreateAdminRequestDto
            {
                FirstName = "New",
                SecondName = "Admin",
                Email = "newadmin@test.com",
                Password = "Password123!"
            };

            // Act
            var result = await _service.CreateAdminAsync(request);

            // Assert
            Assert.Equal("newadmin@test.com", result.Email);
            Assert.Equal("SuperUser", result.Role);
            _userRepositoryMock.Verify(r => r.AddAsync(It.Is<User>(u => u.Password == "hashed_password_123"), It.IsAny<CancellationToken>()), Times.Once);
        }
    }
}
