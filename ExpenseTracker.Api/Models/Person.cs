namespace ExpenseTracker.Api.Models
{
    /// <summary>
    /// Representa uma pessoa cadastrada no sistema financeiro, 
    /// que atua como titular de diversas transações.
    /// </summary>
    public class Person
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int Age { get; set; }
        /// <summary>
        /// Lista das transações financeiras vinculadas a esta pessoa (Relacionamento 1:N).
        /// </summary>
        public List<Transaction> Transactions { get; set; } = new();
    }
}