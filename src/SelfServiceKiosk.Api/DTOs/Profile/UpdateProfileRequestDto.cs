using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.DTOs.Profile;

/// <summary>
/// Reuses the SAME validation rules as registration (minus password).
/// </summary>
public class UpdateProfileRequestDto
{
    [Required(ErrorMessage = "First name is required.")]
    [MaxLength(50, ErrorMessage = "First name cannot exceed 50 characters.")]
    public string FirstName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Second name is required.")]
    [MaxLength(50, ErrorMessage = "Second name cannot exceed 50 characters.")]
    public string SecondName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
    [MaxLength(50, ErrorMessage = "Email cannot exceed 50 characters.")]
    public string Email { get; set; } = string.Empty;
}
