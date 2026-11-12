using Microsoft.AspNetCore.Identity;
using SelfServiceKiosk.Api.DTOs.Profile;
using SelfServiceKiosk.Api.Exceptions;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Services;

public class ProfileService : IProfileService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher<User> _passwordHasher;
    private readonly ILogger<ProfileService> _logger;

    public ProfileService(
        IUserRepository userRepository,
        IPasswordHasher<User> passwordHasher,
        ILogger<ProfileService> logger)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _logger = logger;
    }

    public async Task<ProfileResponseDto> GetMyProfileAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            throw new InvalidCredentialsException();
        }

        return Map(user); // <--- Uses the local Map method
    }

    public async Task<ProfileResponseDto> UpdateMyProfileAsync(
        int userId,
        UpdateProfileRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            throw new InvalidCredentialsException();
        }

        var normalisedEmail = request.Email.Trim().ToLowerInvariant();
        if (!string.Equals(user.Email, normalisedEmail, StringComparison.OrdinalIgnoreCase))
        {
            var existing = await _userRepository.GetByEmailAsync(normalisedEmail, cancellationToken);
            if (existing is not null && existing.UserId != userId)
            {
                throw new EmailAlreadyExistsException();
            }
        }

        user.FirstName = request.FirstName.Trim();
        user.SecondName = request.SecondName.Trim();
        user.Email = normalisedEmail;

        await _userRepository.UpdateAsync(user, cancellationToken);

        _logger.LogInformation("Profile updated for user {UserId}.", user.UserId);

        return Map(user);
    }

    public async Task ChangePasswordAsync(int userId, ChangePasswordRequestDto request, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken)
            ?? throw new InvalidOperationException("User not found.");

        var verificationResult = _passwordHasher.VerifyHashedPassword(user, user.Password, request.CurrentPassword);
        if (verificationResult == PasswordVerificationResult.Failed)
        {
            throw new ArgumentException("Incorrect current password.");
        }

        user.Password = _passwordHasher.HashPassword(user, request.NewPassword);
        await _userRepository.UpdateAsync(user, cancellationToken);

        _logger.LogInformation("Password changed for user {UserId}.", userId);
    }

    // THIS IS THE MAP METHOD THAT WAS MISSING
    private static ProfileResponseDto Map(User user) => new()
    {
        UserId = user.UserId,
        FirstName = user.FirstName,
        SecondName = user.SecondName,
        Email = user.Email,
        Role = user.Role.ToString()
    };
}
