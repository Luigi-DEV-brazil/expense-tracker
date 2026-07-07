using ExpenseTracker.Api.Data;
using ExpenseTracker.Api.DTOs;
using ExpenseTracker.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ExpenseTracker.Api.Controllers
{
    // A anotação [ApiController] ativa validações automáticas do .NET
    // A anotação [Route] define que a URL para acessar isso será: localhost:porta/api/people
    [ApiController]
    [Route("api/[controller]")]
    public class PeopleController : ControllerBase
    {
        private readonly AppDbContext _context;

        public PeopleController(AppDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Lista todas as pessoas cadastradas.
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            // O Entity Framework traduz isso para um 'SELECT * FROM People' de forma segura
            var people = await _context.People.ToListAsync();
            return Ok(people);
        }

        /// <summary>
        /// Cria uma nova pessoa no sistema usando o DTO para segurança.
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> Create(CreatePersonRequest request)
        {
            var person = new Person
            {
                Name = request.Name,
                Age = request.Age
            };

            _context.People.Add(person);
            await _context.SaveChangesAsync();

            return Ok(person);
        }

        /// <summary>
        /// Remove uma pessoa do sistema.
        /// </summary>
        /// <remarks>
        /// A exclusão das transações vinculadas é garantida pelo comportamento 'Cascade' no banco de dados.
        /// </remarks>
        /// <param name="id">ID da pessoa a ser deletada.</param>
        /// <returns>Retorna 200 OK se deletado, ou 404 NotFound se não existir.</returns>
        
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var person = await _context.People.FindAsync(id);
            if (person == null)
            {
                return NotFound(new { message = "Pessoa não encontrada." });
            }

            _context.People.Remove(person);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Pessoa e suas transações foram apagadas com sucesso." });
        }
    }
}