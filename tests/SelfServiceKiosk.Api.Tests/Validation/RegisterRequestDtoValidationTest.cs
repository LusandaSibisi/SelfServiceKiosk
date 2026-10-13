using System.ComponentModel.DataAnnotations;
using SelfServiceKiosk.Api.DTOs.Auth;

namespace SelfServiceKiosk.Api.Tests.Validation;

/// <summary>
/// Unit tests for the validation rules on RegisterRequestDto.
/// Each test proves one rule (valid input or one specific invalid case).
/// </summary>
public class RegisterRequestDtoValidationTests
{
    /// <summary>
    /// Helper: runs all validation attributes on a DTO and returns the list of error messages.
    /// </summary>
    private static List<ValidationResult> Validate(object dto)
    {
        var results = new List<ValidationResult>();
        var context = new ValidationContext(dto);
        Validator.TryValidateObject(dto, context, results, validateAllProperties: true);
        return results;
    }

    /// <summary>
    /// Helper: builds a valid DTO. Individual tests break one field at a time.
    /// </summary>
    private static RegisterRequestDto ValidDto() => new()
    {
        FirstName = "John",
        SecondName = "Doe",
        Email = "john.doe@example.com",
        Password = "Password123!"
    };

    // ========================================================================
    // HAPPY PATH
    // ========================================================================

    [Fact]
    public void ValidInput_PassesValidation()
    {
        var errors = Validate(ValidDto());
        Assert.Empty(errors);
    }

    // ========================================================================
    // REQUIRED FIELDS
    // ========================================================================

    [Fact]
    public void MissingFirstName_FailsValidation()
    {
        var dto = ValidDto();
        dto.FirstName = "";
        var errors = Validate(dto);
        Assert.Contains(errors, e => e.MemberNames.Contains(nameof(RegisterRequestDto.FirstName)));
    }

    [Fact]
    public void MissingSecondName_FailsValidation()
    {
        var dto = ValidDto();
        dto.SecondName = "";
        var errors = Validate(dto);
        Assert.Contains(errors, e => e.MemberNames.Contains(nameof(RegisterRequestDto.SecondName)));
    }

    [Fact]
    public void MissingEmail_FailsValidation()
    {
        var dto = ValidDto();
        dto.Email = "";
        var errors = Validate(dto);
        Assert.Contains(errors, e => e.MemberNames.Contains(nameof(RegisterRequestDto.Email)));
    }

    [Fact]
    public void MissingPassword_FailsValidation()
    {
        var dto = ValidDto();
        dto.Password = "";
        var errors = Validate(dto);
        Assert.Contains(errors, e => e.MemberNames.Contains(nameof(RegisterRequestDto.Password)));
    }

    // ========================================================================
    // EMAIL FORMAT
    // ========================================================================

    [Theory]
    [InlineData("not-an-email")]
    [InlineData("missing@")]
    [InlineData("@missing-local.com")]
    [InlineData("no-domain")]
    public void InvalidEmailFormat_FailsValidation(string invalidEmail)
    {
        var dto = ValidDto();
        dto.Email = invalidEmail;
        var errors = Validate(dto);
        Assert.Contains(errors, e => e.MemberNames.Contains(nameof(RegisterRequestDto.Email)));
    }

    // ========================================================================
    // PASSWORD STRENGTH
    // ========================================================================

    [Theory]
    [InlineData("short1!")]         // Less than 8 chars
    [InlineData("alllowercase1!")]  // No uppercase
    [InlineData("ALLUPPERCASE1!")]  // No lowercase
    [InlineData("NoNumbers!!")]     // No digit
    [InlineData("NoSpecial123")]    // No special character
    public void WeakPassword_FailsValidation(string weakPassword)
    {
        var dto = ValidDto();
        dto.Password = weakPassword;
        var errors = Validate(dto);
        Assert.Contains(errors, e => e.MemberNames.Contains(nameof(RegisterRequestDto.Password)));
    }

    // ========================================================================
    // MAX LENGTHS (matching DB column sizes)
    // ========================================================================

    [Fact]
    public void FirstNameOver50Chars_FailsValidation()
    {
        var dto = ValidDto();
        dto.FirstName = new string('A', 51);
        var errors = Validate(dto);
        Assert.Contains(errors, e => e.MemberNames.Contains(nameof(RegisterRequestDto.FirstName)));
    }

    [Fact]
    public void SecondNameOver50Chars_FailsValidation()
    {
        var dto = ValidDto();
        dto.SecondName = new string('A', 51);
        var errors = Validate(dto);
        Assert.Contains(errors, e => e.MemberNames.Contains(nameof(RegisterRequestDto.SecondName)));
    }

    [Fact]
    public void EmailOver50Chars_FailsValidation()
    {
        var dto = ValidDto();
        dto.Email = new string('a', 45) + "@test.com"; // 54 chars
        var errors = Validate(dto);
        Assert.Contains(errors, e => e.MemberNames.Contains(nameof(RegisterRequestDto.Email)));
    }

    [Fact]
    public void PasswordOver100Chars_FailsValidation()
    {
        var dto = ValidDto();
        dto.Password = new string('A', 100) + "a1!"; // 103 chars
        var errors = Validate(dto);
        Assert.Contains(errors, e => e.MemberNames.Contains(nameof(RegisterRequestDto.Password)));
    }

    // ========================================================================
    // ERROR MESSAGES NEVER ECHO THE PASSWORD
    // ========================================================================

    [Fact]
    public void WeakPassword_ErrorMessageDoesNotContainThePassword()
    {
        var dto = ValidDto();
        dto.Password = "secret";
        var errors = Validate(dto);

        var allMessages = string.Join(" | ", errors.Select(e => e.ErrorMessage));
        Assert.DoesNotContain("secret", allMessages);
    }
}
