using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ClipFlow.API.Data;
using ClipFlow.API.DTOs;
using ClipFlow.API.Models;

namespace ClipFlow.API.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AppDbContext db, IConfiguration config) : ControllerBase
{
    [HttpPost("login")]
    public IActionResult Login([FromBody] LoginRequest req)
    {
        // Demo: accept any credentials with demo@clipflow.app or create on the fly
        var user = db.Users.FirstOrDefault(u => u.Email == req.Email);
        if (user == null)
        {
            // Auto-create user for demo purposes
            user = new User
            {
                Id = Guid.NewGuid(),
                Name = req.Email.Split('@')[0],
                Email = req.Email,
                AvatarUrl = $"https://ui-avatars.com/api/?name={Uri.EscapeDataString(req.Email.Split('@')[0])}&background=6366f1&color=fff"
            };
            db.Users.Add(user);
            db.SaveChanges();
        }

        var token = GenerateJwt(user);
        return Ok(new LoginResponse(token, user.Name, user.Email, user.AvatarUrl));
    }

    [HttpPost("register")]
    public IActionResult Register([FromBody] RegisterRequest req)
    {
        if (db.Users.Any(u => u.Email == req.Email))
            return BadRequest(new { message = "Email already registered" });

        var user = new User { Name = req.Name, Email = req.Email,
            AvatarUrl = $"https://ui-avatars.com/api/?name={Uri.EscapeDataString(req.Name)}&background=6366f1&color=fff" };
        db.Users.Add(user);
        db.SaveChanges();

        return Ok(new LoginResponse(GenerateJwt(user), user.Name, user.Email, user.AvatarUrl));
    }

    private string GenerateJwt(User user)
    {
        var key = Encoding.UTF8.GetBytes(config["Jwt:Key"] ?? "clipflow-demo-secret-key-for-review-2024");
        var creds = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256);
        var claims = new[] {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.Name)
        };
        var token = new JwtSecurityToken(
            issuer: "clipflow",
            audience: "clipflow",
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: creds
        );
        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
