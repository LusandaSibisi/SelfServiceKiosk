using Microsoft.AspNetCore.Identity;
using SelfServiceKiosk.Api.DTOs.AdminUsers;
using SelfServiceKiosk.Api.Enums;
using SelfServiceKiosk.Api.Exceptions;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Services;

public class AdminUserService : IAdminUserService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher<User> _passwordHasher;
    private readonly ILogger<AdminUserService> _logger;

    public AdminUserService(
        IUserRepository userRepository,
        IPasswordHasher<User> passwordHasher,
        ILogger<AdminUserService> logger)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _logger = logger;
    }

    public async Task<(IReadOnlyList<AdminUserResponseDto> Items, int TotalCount)> GetUsersAsync(
        int page, int pageSize, string? searchTerm, CancellationToken cancellationToken = default)
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 10;
        if (pageSize > 100) pageSize = 100;

        var (items, total) = await _userRepository.GetPagedUsersAsync(page, pageSize, searchTerm, cancellationToken);
        return (items.Select(Map).ToList(), total);
    }

    public async Task<AdminUserResponseDto> GetUserByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new InvalidOperationException("User not found.");
        return Map(user);
    }

    public async Task<AdminUserResponseDto> DeactivateUserAsync(int targetUserId, int currentAdminId, CancellationToken cancellationToken = default)
    {
        if (targetUserId == currentAdminId)
        {
            throw new ArgumentException("Administrators cannot deactivate their own account.");
        }

        var user = await _userRepository.GetByIdAsync(targetUserId, cancellationToken)
            ?? throw new InvalidOperationException("User not found.");

        if (!user.IsActive) return Map(user); // Already deactivated

        user.IsActive = false;
        await _userRepository.UpdateAsync(user, cancellationToken);
        _logger.LogInformation("Admin {AdminId} deactivated user {UserId}.", currentAdminId, user.UserId);

        return Map(user);
    }

    public async Task<AdminUserResponseDto> ReactivateUserAsync(int targetUserId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(targetUserId, cancellationToken)
            ?? throw new InvalidOperationException("User not found.");

        if (user.IsActive) return Map(user); // Already active

        user.IsActive = true;
        await _userRepository.UpdateAsync(user, cancellationToken);
        _logger.LogInformation("Reactivated user {UserId}.", user.UserId);

        return Map(user);
    }

    public async Task<AdminUserResponseDto> CreateAdminAsync(CreateAdminRequestDto request, CancellationToken cancellationToken = default)
    {
        var existingUser = await _userRepository.GetByEmailAsync(request.Email, cancellationToken);
        if (existingUser != null) throw new EmailAlreadyExistsException();

        var newAdmin = new User
        {
            FirstName = request.FirstName.Trim(),
            SecondName = request.SecondName.Trim(),
            Email = request.Email.Trim().ToLowerInvariant(),
            Role = UserRole.SuperUser, // Force Admin Role
            IsActive = true
        };

        newAdmin.Password = _passwordHasher.HashPassword(newAdmin, request.Password);
        await _userRepository.AddAsync(newAdmin, cancellationToken);

        _logger.LogInformation("Created new Administrator account {UserId}.", newAdmin.UserId);
        return Map(newAdmin);
    }

    private static AdminUserResponseDto Map(User user) => new()
    {
        UserId = user.UserId,
        FirstName = user.FirstName,
        SecondName = user.SecondName,
        Email = user.Email,
        Role = user.Role.ToString(),
        IsActive = user.IsActive
    };
}
