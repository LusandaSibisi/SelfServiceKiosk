using System.ComponentModel.DataAnnotations;
using SelfServiceKiosk.Api.Validation;

namespace SelfServiceKiosk.Api.DTOs.Auth;

public class RegisterRequestDto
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

    [Required(ErrorMessage = "Password is required.")]
    [MaxLength(50, ErrorMessage = "Password cannot exceed 50 characters.")]
    [StrongPassword]
    public string Password { get; set; } = string.Empty;
}
