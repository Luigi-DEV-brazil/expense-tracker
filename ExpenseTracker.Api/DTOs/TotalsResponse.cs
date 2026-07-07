namespace ExpenseTracker.Api.DTOs
{
   /// <summary>
    /// DTO de resposta que encapsula o resumo financeiro geral da aplicação e os saldos individuais.
    /// </summary>
    public class PersonTotalsResponse
    {
        public string Name { get; set; } = string.Empty;
        public decimal TotalIncome { get; set; }
        public decimal TotalExpense { get; set; }
        public decimal Balance { get; set; }
    }

    public class SummaryResponse
    {
        public List<PersonTotalsResponse> People { get; set; } = new();
        public decimal GeneralTotalIncome { get; set; }
        public decimal GeneralTotalExpense { get; set; }
        public decimal GeneralBalance { get; set; }
    }
}