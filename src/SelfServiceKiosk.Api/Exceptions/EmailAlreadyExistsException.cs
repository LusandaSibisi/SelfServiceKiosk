namespace SelfServiceKiosk.Api.Exceptions;

public class EmailAlreadyExistsException : Exception
{
    public EmailAlreadyExistsException() : base("An account with this email address already exists.") { }
}
