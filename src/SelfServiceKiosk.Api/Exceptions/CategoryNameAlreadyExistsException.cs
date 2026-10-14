namespace SelfServiceKiosk.Api.Exceptions;

public class CategoryNameAlreadyExistsException : Exception
{
    public CategoryNameAlreadyExistsException() : base("A category with this name already exists.") { }
}
