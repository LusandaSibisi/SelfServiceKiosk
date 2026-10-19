using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.DTOs.AdminUsers;

public class CreateAdminRequestDto
{
    [Required, MaxLength(50)]
    public string FirstName { get; set; } = string.Empty;

    [Required, MaxLength(50)]
    public string SecondName { get; set; } = string.Empty;

    [Required, EmailAddress, MaxLength(50)]
    public string Email { get; set; } = string.Empty;

    [Required, MinLength(8), MaxLength(100)]
    public string Password { get; set; } = string.Empty;
}
