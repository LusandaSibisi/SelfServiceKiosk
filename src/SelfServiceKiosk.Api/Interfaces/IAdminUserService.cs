using SelfServiceKiosk.Api.DTOs.AdminUsers;

namespace SelfServiceKiosk.Api.Interfaces;

public interface IAdminUserService
{
    Task<(IReadOnlyList<AdminUserResponseDto> Items, int TotalCount)> GetUsersAsync(
        int page, int pageSize, string? searchTerm, CancellationToken cancellationToken = default);

    Task<AdminUserResponseDto> GetUserByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<AdminUserResponseDto> DeactivateUserAsync(int targetUserId, int currentAdminId, CancellationToken cancellationToken = default);
    Task<AdminUserResponseDto> ReactivateUserAsync(int targetUserId, CancellationToken cancellationToken = default);
    Task<AdminUserResponseDto> CreateAdminAsync(CreateAdminRequestDto request, CancellationToken cancellationToken = default);
}
