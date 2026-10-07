using SelfServiceKiosk.Api.Enums;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Tests;

public static class TestUsers
{
    public static User CreateUser(
        int userId = 1,
        string firstName = "Test",
        string secondName = "Sibisi",
        string email = "user@kiosk.test",
        string password = "Password123!",
        UserRole role = UserRole.User)
    {
        return new User
        {
            UserId = userId,
            FirstName = firstName,
            SecondName = secondName,
            Email = email,
            Password = password,
            Role = role
        };
    }
}
