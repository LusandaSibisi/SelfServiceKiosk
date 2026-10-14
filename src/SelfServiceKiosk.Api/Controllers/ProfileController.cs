using System.Globalization;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SelfServiceKiosk.Api.Constants;
using SelfServiceKiosk.Api.DTOs.Profile;
using SelfServiceKiosk.Api.Interfaces;

namespace SelfServiceKiosk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize] // <-- Every endpoint here requires a valid JWT
public class ProfileController : ControllerBase
{
    private readonly IProfileService _profileService;

    public ProfileController(IProfileService profileService)
    {
        _profileService = profileService;
    }

    /// <summary>Returns the profile of the user identified by the JWT.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(ProfileResponseDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<ProfileResponseDto>> GetMyProfile(CancellationToken cancellationToken)
    {
        var userId = GetUserIdFromToken();
        var profile = await _profileService.GetMyProfileAsync(userId, cancellationToken);
        return Ok(profile);
    }

    /// <summary>Updates the profile of the user identified by the JWT.</summary>
    [HttpPut]
    [ProducesResponseType(typeof(ProfileResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ProfileResponseDto>> UpdateMyProfile(
        [FromBody] UpdateProfileRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = GetUserIdFromToken();
        var updated = await _profileService.UpdateMyProfileAsync(userId, request, cancellationToken);
        return Ok(updated);
    }

    /// <summary>
    /// SECURITY: Reads the user ID from the JWT only. It is NEVER read from the URL or body.
    /// </summary>
    private int GetUserIdFromToken()
    {
        var claim = User.FindFirstValue(KioskClaimTypes.UserId)
                    ?? throw new InvalidOperationException("Token is missing the user id claim.");

        return int.Parse(claim, CultureInfo.InvariantCulture);
    }
}
