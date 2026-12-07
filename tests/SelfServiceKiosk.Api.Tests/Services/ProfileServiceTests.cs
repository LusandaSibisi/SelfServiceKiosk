using System;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using Moq;
using SelfServiceKiosk.Api.DTOs.Profile;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;
using SelfServiceKiosk.Api.Services;
using Xunit;

namespace SelfServiceKiosk.Tests.Services
{
    public class ProfileServiceTests
    {
        private readonly Mock<IUserRepository> _userRepositoryMock;
        private readonly Mock<IPasswordHasher<User>> _passwordHasherMock;
        private readonly Mock<ILogger<ProfileService>> _loggerMock;
        private readonly ProfileService _service;

        public ProfileServiceTests()
        {
            _userRepositoryMock = new Mock<IUserRepository>();
            _passwordHasherMock = new Mock<IPasswordHasher<User>>();
            _loggerMock = new Mock<ILogger<ProfileService>>();

            _service = new ProfileService(_userRepositoryMock.Object, _passwordHasherMock.Object, _loggerMock.Object);
        }

        [Fact]
        public async Task GetMyProfile_ReturnsData()
        {
            // Arrange
            // FIXED: We mock the User entity, not the ProfileResponseDto
            var user = new User
            {
                UserId = 1,
                FirstName = "John",
                SecondName = "Doe",
                Email = "john@test.com"
            };

            _userRepositoryMock.Setup(r => r.GetByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(user);

            // Act
            var result = await _service.GetMyProfileAsync(1);

            // Assert
            Assert.Equal("John", result.FirstName);
            Assert.Equal("john@test.com", result.Email);
        }
    }
}
