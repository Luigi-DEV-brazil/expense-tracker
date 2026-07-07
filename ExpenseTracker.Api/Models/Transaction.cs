namespace ExpenseTracker.Api.Models
{
    /// <summary>
    /// Representa um lançamento financeiro individual, seja ele uma receita ou despesa,
    /// associado a uma pessoa específica.
    /// </summary>
    public class Transaction
    {
        public int Id { get; set; }
        public string Description { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public TransactionType Type { get; set; }
        public int PersonId { get; set; }
        public DateTime Date { get; set; } // NOVO: Campo de Data
    }
}