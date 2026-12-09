# BAC BO AI Live — integração automática

Este projeto liga o painel web a um fornecedor externo de resultados Bac Bo Live.
A fonte encontrada é a LynxMetrics; ela declara que fornece resultados da mesa Bac Bo da Evolution, mas não é afiliada à Evolution. Confirme termos, disponibilidade, preço e permissões diretamente com o fornecedor.

## Segurança
- A chave API fica **apenas no servidor**, na variável de ambiente `BACBO_API_KEY`.
- Nunca coloque a chave no HTML/JavaScript do navegador, num repositório público ou numa mensagem de chat.
- Não use a mesma chave noutros serviços. Rode-a no painel do fornecedor se suspeitar de exposição.
- Em alojamento público, adicione autenticação à aplicação antes de a disponibilizar a terceiros.

## Preparação
1. Crie conta no fornecedor e confirme o e-mail.
2. Consulte a página Bac Bo Live e a documentação: https://lynxmetrics.com/apis/bacbo-live e https://lynxmetrics.com/docs/bacbo-live
3. Ative o teste/assinatura, confirme os limites e copie a chave específica de Bac Bo Live.
4. Instale Node.js 20 ou superior.
5. Na pasta do projeto, execute:
   ```bash
   npm install
   ```
6. Defina a variável de ambiente `BACBO_API_KEY` com a chave. Exemplo Linux/macOS:
   ```bash
   export BACBO_API_KEY="sua_chave"
   npm start
   ```
   No Windows PowerShell:
   ```powershell
   $env:BACBO_API_KEY="sua_chave"
   npm start
   ```
7. Abra http://localhost:3000

## Deploy
Pode alojar este projeto num serviço que suporte Node.js e conexões SSE. Configure `BACBO_API_KEY` como Secret/Environment Variable no painel do alojamento. Não a inclua nos ficheiros enviados. Desative buffering de proxy para a rota `/api/stream` se o alojamento o exigir.

## O que a integração faz
- `/api/stream` encaminha eventos `ready`, `round`, `correction` e outros eventos SSE da fonte.
- `/api/status` verifica se a chave está configurada e consulta a última ronda.
- O navegador reconecta automaticamente com EventSource.
- O painel guarda os resultados recebidos localmente no navegador.

## Limites
A fonte pode atrasar, corrigir ou deixar de enviar resultados. O painel identifica a ligação como fonte externa e mostra o estado de conexão. Os resultados passados não permitem prever com certeza a próxima ronda. Não existe garantia de 90% ou 100% de acerto.
