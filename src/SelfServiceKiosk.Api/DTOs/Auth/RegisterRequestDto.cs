using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.DTOs.Auth;

public class RegisterRequestDto
{
    [Required, MaxLength(50)] public string FirstName { get; set; } = string.Empty;
    [Required, MaxLength(50)] public string SecondName { get; set; } = string.Empty;
    [Required, EmailAddress, MaxLength(50)] public string Email { get; set; } = string.Empty;
    [MaxLength(20)] public string MobileNumber { get; set; } = string.Empty;
    [Required, MinLength(8), MaxLength(100)] public string Password { get; set; } = string.Empty;
}
