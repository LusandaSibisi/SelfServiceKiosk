using SelfServiceKiosk.Api.DTOs.Profile;

namespace SelfServiceKiosk.Api.Interfaces;

public interface IProfileService
{
    Task<ProfileResponseDto> GetMyProfileAsync(int userId, CancellationToken cancellationToken = default);
    Task<ProfileResponseDto> UpdateMyProfileAsync(int userId, UpdateProfileRequestDto request, CancellationToken cancellationToken = default);
}
