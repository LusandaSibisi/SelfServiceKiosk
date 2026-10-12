using SelfServiceKiosk.Api.DTOs.Test500;

namespace SelfServiceKiosk.Api.Interfaces;

public interface ITest500Service
{
    Task<Test500ResponseDto> GetUserMessageAsync(int id);
    Task<Test500ResponseDto> GetSuperUserMessageAsync(int id);
}
