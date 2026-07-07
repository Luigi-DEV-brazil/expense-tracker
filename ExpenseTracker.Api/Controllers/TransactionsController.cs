using ExpenseTracker.Api.Data;
using ExpenseTracker.Api.DTOs;
using ExpenseTracker.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ExpenseTracker.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TransactionsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public TransactionsController(AppDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Lista todas as transações cadastradas.
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var transactions = await _context.Transactions.ToListAsync();
            return Ok(transactions);
        }

        /// <summary>
        /// Registra uma nova transação financeira.
        /// </summary>
        /// <remarks>
        /// Usuários menores de 18 anos só podem registrar transações do tipo Despesa (Expense).
        /// </remarks>
        [HttpPost]
        public async Task<IActionResult> Create(CreateTransactionRequest request)
        {
            var person = await _context.People.FindAsync(request.PersonId);
            if (person == null)
            {
                return NotFound(new { message = "Pessoa não encontrada." });
            }

            // Validação da regra de negócio
            if (person.Age < 18 && request.Type == TransactionType.Income)
            {
                return BadRequest(new { message = "Pessoas menores de 18 anos só podem cadastrar despesas." });
            }

           var transaction = new Transaction
            {
                Description = request.Description,
                Amount = request.Amount,
                Type = request.Type,
                PersonId = request.PersonId,
                Date = request.Date // NOVO: Salva a data exata informada pelo usuário
            };

            _context.Transactions.Add(transaction);
            await _context.SaveChangesAsync();

            return Ok(transaction);
        }

        /// <summary>
        /// Consulta os totais financeiros
        /// </summary>
        /// <remarks>
        /// O comando 'Include' traz as transações aninhadas (JOIN no SQL) para evitar o problema de consultas N+1 e melhorar a performance.
        /// </remarks>
        [HttpGet("totals")]
        public async Task<IActionResult> GetTotals()
        {
            // O comando 'Include' traz as transações junto com as pessoas,
            // evitando consultas extras ao banco de dados e melhorando a performance.
            var people = await _context.People.Include(p => p.Transactions).ToListAsync();

            var summary = new SummaryResponse();

            foreach (var person in people)
            {
                // O LINQ permite somar os valores diretamente na memória de forma muito limpa.
                var income = person.Transactions.Where(t => t.Type == TransactionType.Income).Sum(t => t.Amount);
                var expense = person.Transactions.Where(t => t.Type == TransactionType.Expense).Sum(t => t.Amount);
                
                var personTotals = new PersonTotalsResponse
                {
                    Name = person.Name,
                    TotalIncome = income,
                    TotalExpense = expense,
                    Balance = income - expense
                };

                summary.People.Add(personTotals);

                // Acumula os valores no totalizador geral exigido no final da listagem
                summary.GeneralTotalIncome += income;
                summary.GeneralTotalExpense += expense;
            }

            summary.GeneralBalance = summary.GeneralTotalIncome - summary.GeneralTotalExpense;

            return Ok(summary);
        }
    }
}