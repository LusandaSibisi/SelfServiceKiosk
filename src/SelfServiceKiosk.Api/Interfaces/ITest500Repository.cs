namespace SelfServiceKiosk.Api.Interfaces;

public interface ITest500Repository
{
    Task<string> GetMessageAsync(int id);
}
