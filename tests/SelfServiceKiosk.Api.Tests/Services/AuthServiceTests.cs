using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using SelfServiceKiosk.Api.DTOs.Auth;
using SelfServiceKiosk.Api.Enums;
using SelfServiceKiosk.Api.Exceptions;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;
using SelfServiceKiosk.Api.Services;

namespace SelfServiceKiosk.Api.Tests.Services;

/// <summary>
/// Unit tests for the login and registration rules. The repository and token service are mocked,
/// so these tests need no database and run in milliseconds.
/// Test names follow: Method_Scenario_ExpectedResult.
/// </summary>
public class AuthServiceTests
{
    private const string CorrectPassword = "Fake-Test-Passw0rd!";
    private static readonly DateTime TokenExpiry = new(2030, 1, 1, 0, 0, 0, DateTimeKind.Utc);

    private readonly Mock<IUserRepository> _userRepository = new();
    private readonly Mock<ITokenService> _tokenService = new();
    private readonly PasswordHasher<User> _passwordHasher = new();
    private readonly AuthService _sut;

    public AuthServiceTests()
    {
        _tokenService
            .Setup(service => service.CreateAccessToken(It.IsAny<User>()))
            .Returns(new TokenResult("test-token", TokenExpiry));

        _sut = new AuthService(
            _userRepository.Object,
            _passwordHasher,
            _tokenService.Object,
            NullLogger<AuthService>.Instance);
    }

    // ========================================================================
    // LOGIN TESTS
    // ========================================================================

    [Fact]
    public async Task LoginAsync_UserWithCorrectPassword_ReturnsTokenAndUserDetails()
    {
        var account = ArrangeExistingAccount(UserRole.User);
        var request = new LoginRequestDto { Email = account.Email, Password = CorrectPassword };

        var response = await _sut.LoginAsync(request, UserRole.User);

        Assert.Equal("test-token", response.AccessToken);
        Assert.Equal(TokenExpiry, response.ExpiresAtUtc);
        Assert.Equal(account.UserId, response.User.UserId);
        Assert.Equal(UserRole.User, response.User.Role);
    }

    [Fact]
    public async Task LoginAsync_SuperUserWithCorrectPassword_ReturnsSuperUserRole()
    {
        var account = ArrangeExistingAccount(UserRole.SuperUser);
        var request = new LoginRequestDto { Email = account.Email, Password = CorrectPassword };

        var response = await _sut.LoginAsync(request, UserRole.SuperUser);

        Assert.Equal(UserRole.SuperUser, response.User.Role);
    }

    [Fact]
    public async Task LoginAsync_UnknownEmail_ThrowsInvalidCredentials()
    {
        _userRepository
            .Setup(repository => repository.GetByEmailAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((User?)null);
        var request = new LoginRequestDto { Email = "nobody@kiosk.test", Password = CorrectPassword };

        await Assert.ThrowsAsync<InvalidCredentialsException>(() => _sut.LoginAsync(request, UserRole.User));

        AssertNoTokenWasIssued();
    }

    [Fact]
    public async Task LoginAsync_WrongPassword_ThrowsInvalidCredentials()
    {
        var account = ArrangeExistingAccount(UserRole.User);
        var request = new LoginRequestDto { Email = account.Email, Password = "Wrong-Passw0rd!" };

        await Assert.ThrowsAsync<InvalidCredentialsException>(() => _sut.LoginAsync(request, UserRole.User));

        AssertNoTokenWasIssued();
    }

    [Fact]
    public async Task LoginAsync_UserOnSuperUserEndpoint_ThrowsInvalidCredentials()
    {
        var account = ArrangeExistingAccount(UserRole.User);
        var request = new LoginRequestDto { Email = account.Email, Password = CorrectPassword };

        await Assert.ThrowsAsync<InvalidCredentialsException>(() => _sut.LoginAsync(request, UserRole.SuperUser));

        AssertNoTokenWasIssued();
    }

    [Fact]
    public async Task LoginAsync_SuperUserOnUserEndpoint_ThrowsInvalidCredentials()
    {
        var account = ArrangeExistingAccount(UserRole.SuperUser);
        var request = new LoginRequestDto { Email = account.Email, Password = CorrectPassword };

        await Assert.ThrowsAsync<InvalidCredentialsException>(() => _sut.LoginAsync(request, UserRole.User));

        AssertNoTokenWasIssued();
    }

    // === ADDED: Deactivated user cannot log in (BR-09) ===
    [Fact]
    public async Task LoginAsync_DeactivatedAccount_ThrowsAccountDeactivatedException()
    {
        var account = ArrangeExistingAccount(UserRole.User);
        account.IsActive = false; // Deactivate the account

        var request = new LoginRequestDto { Email = account.Email, Password = CorrectPassword };

        await Assert.ThrowsAsync<AccountDeactivatedException>(() => _sut.LoginAsync(request, UserRole.User));

        AssertNoTokenWasIssued();
    }

    // ========================================================================
    // REGISTRATION TESTS
    // ========================================================================

    // === ADDED: Registration success ===
    [Fact]
    public async Task RegisterAsync_NewEmail_CreatesUserWithUserRole()
    {
        // Arrange: no existing user with this email
        _userRepository
            .Setup(repo => repo.GetByEmailAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((User?)null);

        var request = new RegisterRequestDto
        {
            FirstName = "Jane",
            SecondName = "Doe",
            Email = "jane.doe@kiosk.test",
            Password = CorrectPassword
        };

        // Act
        var response = await _sut.RegisterAsync(request);

        // Assert: response DTO carries the correct details and a User role
        Assert.Equal("Jane", response.FirstName);
        Assert.Equal("Doe", response.SecondName);
        Assert.Equal("jane.doe@kiosk.test", response.Email);
        Assert.Equal(UserRole.User.ToString(), response.Role);

        // Assert: the user was actually saved to the repository
        _userRepository.Verify(
            repo => repo.AddAsync(It.IsAny<User>(), It.IsAny<CancellationToken>()),
            Times.Once);
    }

    // === ADDED: Duplicate email registration throws ===
    [Fact]
    public async Task RegisterAsync_ExistingEmail_ThrowsEmailAlreadyExistsException()
    {
        // Arrange: pretend the email is already taken
        var existingUser = TestUsers.CreateUser(email: "taken@kiosk.test");
        _userRepository
            .Setup(repo => repo.GetByEmailAsync("taken@kiosk.test", It.IsAny<CancellationToken>()))
            .ReturnsAsync(existingUser);

        var request = new RegisterRequestDto
        {
            FirstName = "Jane",
            SecondName = "Doe",
            Email = "taken@kiosk.test",
            Password = CorrectPassword
        };

        // Act + Assert
        await Assert.ThrowsAsync<EmailAlreadyExistsException>(() => _sut.RegisterAsync(request));

        // Assert: no new user was added
        _userRepository.Verify(
            repo => repo.AddAsync(It.IsAny<User>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    // ========================================================================
    // HELPERS
    // ========================================================================

    private User ArrangeExistingAccount(UserRole role)
    {
        var account = TestUsers.CreateUser(role: role);
        account.Password = _passwordHasher.HashPassword(account, CorrectPassword);

        _userRepository
            .Setup(repository => repository.GetByEmailAsync(account.Email, It.IsAny<CancellationToken>()))
            .ReturnsAsync(account);

        return account;
    }

    private void AssertNoTokenWasIssued()
    {
        _tokenService.Verify(service => service.CreateAccessToken(It.IsAny<User>()), Times.Never);
    }
}
