using SelfServiceKiosk.Api.Mappers;
using Microsoft.AspNetCore.Identity;
using SelfServiceKiosk.Api.DTOs.Auth;
using SelfServiceKiosk.Api.Enums;
using SelfServiceKiosk.Api.Exceptions;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Services;


public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher<User> _passwordHasher;
    private readonly ITokenService _tokenService;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        IUserRepository userRepository,
        IPasswordHasher<User> passwordHasher,
        ITokenService tokenService,
        ILogger<AuthService> logger)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _tokenService = tokenService;
        _logger = logger;
    }

    public async Task<LoginResponseDto> LoginAsync(
        LoginRequestDto request,
        Enums.UserRole requiredRole,
        CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByEmailAsync(request.Email, cancellationToken);
        if (user is null)
        {

            _logger.LogWarning("Login failed: no account matches the supplied email.");
            throw new InvalidCredentialsException();
        }

        var verification = _passwordHasher.VerifyHashedPassword(user, user.Password, request.Password);
        if (verification == PasswordVerificationResult.Failed)
        {
            _logger.LogWarning("Login failed for user {UserId}: wrong password.", user.UserId);
            throw new InvalidCredentialsException();
        }


        if (user.Role != requiredRole)
        {
            _logger.LogWarning(
                "Login failed for user {UserId}: the account is not a {RequiredRole}.",
                user.UserId,
                requiredRole);
            throw new InvalidCredentialsException();
        }

        // BR-09: A deactivated user cannot log in. Only revealed after the password is proven.
        if (!user.IsActive)
        {
            _logger.LogWarning("Login refused for user {UserId}: the account is deactivated.", user.UserId);
            throw new AccountDeactivatedException();
        }

        var token = _tokenService.CreateAccessToken(user);

        _logger.LogInformation("User {UserId} logged in as {Role}.", user.UserId, user.Role);

        return user.ToLoginResponseDto(token);
    }


    public async Task<RegisterResponseDto> RegisterAsync(
        RegisterRequestDto request,
        CancellationToken cancellationToken = default)
    {

        var existingUser = await _userRepository.GetByEmailAsync(request.Email, cancellationToken);
        if (existingUser is not null)
        {

            _logger.LogWarning("Registration failed: an account with the supplied email already exists.");
            throw new EmailAlreadyExistsException();
        }


        var newUser = new User
        {
            FirstName = request.FirstName.Trim(),
            SecondName = request.SecondName.Trim(),
            Email = request.Email.Trim().ToLowerInvariant(), 
            Role = UserRole.User
        };


        newUser.Password = _passwordHasher.HashPassword(newUser, request.Password);

        await _userRepository.AddAsync(newUser, cancellationToken);

        _logger.LogInformation(
            "Registered a new account for user {UserId} with role {Role}.",
            newUser.UserId,
            newUser.Role);


        return new RegisterResponseDto
        {
            UserId = newUser.UserId,
            FirstName = newUser.FirstName,
            SecondName = newUser.SecondName,
            Email = newUser.Email,
            Role = newUser.Role.ToString()
        };
    }
}
