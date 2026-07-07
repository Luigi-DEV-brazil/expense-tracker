namespace ExpenseTracker.Api.DTOs
{
    /// <summary>
    /// DTO para criação de uma nova pessoa. 
    /// Ignora o 'Id' para evitar que o cliente force uma chave primária manualmente.
    /// </summary>
    public class CreatePersonRequest
    {
        public string Name { get; set; } = string.Empty;
        public int Age { get; set; }
    }
}