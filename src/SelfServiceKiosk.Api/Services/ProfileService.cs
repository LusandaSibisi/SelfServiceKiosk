using SelfServiceKiosk.Api.DTOs.Profile;
using SelfServiceKiosk.Api.Exceptions;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Services;

public class ProfileService : IProfileService
{
    private readonly IUserRepository _userRepository;
    private readonly ILogger<ProfileService> _logger;

    public ProfileService(IUserRepository userRepository, ILogger<ProfileService> logger)
    {
        _userRepository = userRepository;
        _logger = logger;
    }

    public async Task<ProfileResponseDto> GetMyProfileAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            throw new InvalidCredentialsException(); // Same 401 generic message — don't leak user existence
        }

        return Map(user);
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

        // SECURITY: If the email is being changed, make sure the new one isn't already taken.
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
        // NEVER update Role, Password, or IsActive from this endpoint.

        await _userRepository.UpdateAsync(user, cancellationToken);

        _logger.LogInformation("Profile updated for user {UserId}.", user.UserId);

        return Map(user);
    }

    private static ProfileResponseDto Map(User user) => new()
    {
        UserId = user.UserId,
        FirstName = user.FirstName,
        SecondName = user.SecondName,
        Email = user.Email,
        Role = user.Role.ToString()
    };
}
