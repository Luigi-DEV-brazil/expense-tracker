using ExpenseTracker.Api.Models;

namespace ExpenseTracker.Api.DTOs
{
    /// <summary>
    /// DTO que carrega os dados enviados pelo Front-end para registrar um novo lançamento.
    /// </summary>
    public class CreateTransactionRequest
    {
        public string Description { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public TransactionType Type { get; set; }
        public int PersonId { get; set; }
        public DateTime Date { get; set; } // NOVO: Campo de Data vindo do React
    }
}