using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SelfServiceKiosk.Api.DTOs.Test500;
using SelfServiceKiosk.Api.Enums;
using SelfServiceKiosk.Api.Interfaces;


namespace SelfServiceKiosk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class Test500Controller : ControllerBase
{
    private readonly ITest500Service _test500Service;

    public Test500Controller(ITest500Service test500Service)
    {
        _test500Service = test500Service;
    }

    /// <summary>Returns a successful 200 response.</summary>
    [HttpGet("user")]
    [ProducesResponseType(typeof(Test500ResponseDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<Test500ResponseDto>> GetUser(int id)
    {
        var result = await _test500Service.GetUserMessageAsync(id);
        return Ok(result);
    }

    /// <summary>Returns a 500 error to test global exception handling.</summary>
    [HttpGet("superuser")]
    [Authorize(Roles = nameof(UserRole.SuperUser))]
    [ProducesResponseType(typeof(Test500ResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<Test500ResponseDto>> GetSuperUser(int id)
    {
        var result = await _test500Service.GetSuperUserMessageAsync(id);
        return Ok(result);
    }
}
