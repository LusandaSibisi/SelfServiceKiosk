using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace SelfServiceKiosk.Api.Validation;

/// <summary>
/// Validates that a password meets our strength rules:
/// at least 8 characters, with 1 uppercase, 1 lowercase, 1 digit and 1 special character.
/// </summary>
public class StrongPasswordAttribute : ValidationAttribute
{
    protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
    {
        if (value is not string password || string.IsNullOrWhiteSpace(password))
        {
            return ValidationResult.Success; // [Required] handles empty.
        }

        var errors = new List<string>();

        if (password.Length < 8)
            errors.Add("at least 10 characters");
        if (!password.Any(char.IsUpper))
            errors.Add("one uppercase letter");
        if (!password.Any(char.IsLower))
            errors.Add("one lowercase letter");
        if (!password.Any(char.IsDigit))
            errors.Add("one number");
        if (!password.Any(c => !char.IsLetterOrDigit(c)))
            errors.Add("one special character");

        if (errors.Count > 0)
        {
            return new ValidationResult(
                $"Password must contain {string.Join(", ", errors)}.",
                new[] { validationContext.MemberName ?? "Password" });
        }

        return ValidationResult.Success;
    }
}
