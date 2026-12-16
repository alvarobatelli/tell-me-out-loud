# tell-me-out-loud

![tell-me-out-loud: seu agente de código lê qualquer coisa em voz alta](docs/banner.jpg)

[English](README.md)

**Peça as notícias ao seu agente de código. Ouça enquanto faz o café.**

O seu agente encontra quase tudo, mas devolve tudo como um paredão de texto. Notícias, pesquisas e respostas longas se acumulam no terminal, e ler tudo isso prende os seus olhos na tela.

Com o tell-me-out-loud você pede, e o seu agente lê para você, escrito para o ouvido: frases curtas, cada notícia com a fonte e a data, sem ler link nem código. Você se alonga, cozinha ou anda pela casa. Os links ficam no chat para depois.

> "Notícias de inteligência artificial, últimos 7 dias. Primeira: a OpenAI lançou o GPT-6.3 Astra na sexta-feira, dia 11, segundo a VentureBeat. Ele trabalha sozinho numa mesma tarefa por horas, às vezes por mais de um dia. Segunda: ..."
>
> (Trecho de um boletim real, de dezembro de 2026.)

Notícias são o forte dele, mas ele lê o que você pedir: o resultado de uma pesquisa, uma resposta longa, um texto que você cola.

## Como funciona

1. **Instale** no Claude Code (duas linhas, logo abaixo).
2. **Peça** o que quer ouvir: "diga em voz alta as últimas notícias sobre energia solar".
3. **Escute.** Em um ou dois minutos o agente lê de 3 a 5 notícias, cada uma com a fonte e a data, e pergunta se você quer saber mais de alguma. Diga "para" para cortar, ou "repete" para ouvir de novo.

Ele nunca inventa notícia: sem fonte e data, a notícia não entra. Se o seu agente não consegue buscar na web, ele avisa em vez de chutar.

Ele usa a voz do seu próprio computador: grátis, sem conta, sem configurar nada, em qualquer país. Quer uma voz natural que continua grátis? Use o **Kokoro**, uma voz que roda no seu próprio computador (veja "Voz natural grátis: Kokoro" mais abaixo). Vozes online, com chave, são opcionais.

Ele nunca fala sozinho. Só fala quando você pede.

É uma skill de leitura em voz alta (text to speech) para Claude Code, Codex, Gemini CLI e outros agentes de código, com um modo de resumo de notícias.

## Instalar

Você precisa do [Node.js](https://nodejs.org) 18 ou mais novo (um programa gratuito, instalado uma vez só). Depois digite estas duas linhas no chat do Claude Code, uma de cada vez, apertando Enter depois de cada uma (elas são para o próprio chat, não para uma janela de terminal):

```
/plugin marketplace add alvarobatelli/tell-me-out-loud
/plugin install tell-me-out-loud@tell-me-out-loud
```

Quando ele avisar que instalou, feche o Claude Code e abra de novo (reinicie). Pronto.

Usa outro agente de código (Codex, Gemini CLI e outros)? Num terminal, rode `npx skills add alvarobatelli/tell-me-out-loud -g` (esse instalador pede Node.js 22.20 ou mais novo). Outras formas de instalar estão em "Para quem é técnico", no fim.

## O que pedir

É só conversar com o seu agente. Diga coisas como:

- "Diga em voz alta as últimas notícias sobre carros elétricos."
- "Lê em voz alta: o que você achou naquela pesquisa?"
- "Me conta em voz alta, em espanhol."
- "Fala alto o que estão dizendo sobre essa ferramenta neste mês." (usa a skill last30days, se você tiver)
- "Lê em voz alta isto", seguido de um texto que você cola.

E para controlar:

| Você diz | O que acontece |
|---|---|
| "Para." / "Cala." | Corta o áudio que está tocando, inteiro. |
| "Repete." | Toca de novo a última coisa, sem gerar outra vez. Vale até o seu próximo pedido. |
| "Mais curto." | Diz o mesmo em menos tempo (nas notícias, só as manchetes, uns 30 segundos). |
| "Mais detalhado." | Diz mais, até uns 5 minutos. |
| "Continua." | Depois de uma leitura palavra por palavra que não coube inteira, lê o bloco seguinte. |
| "Quero a voz do MiniMax." | Ele guia você para colocar a sua chave (passos abaixo) e passa a usar essa voz. |
| "Quais vozes em português existem?" | Ele lista algumas e você escolhe uma. |
| "Fala um pouco mais rápido." | Muda a velocidade. |
| "Volta para a voz normal." | Volta para a voz do seu computador. |
| "Usa o meu Kokoro." / "Usa a minha voz local." | Usa uma voz que já roda no seu computador (veja "Voz natural grátis: Kokoro"). |

## Resumo de notícias

Peça "diga em voz alta as últimas notícias sobre X" e o seu agente pesquisa na web com as próprias ferramentas e lê para você:

- o assunto e o período (os últimos 7 dias, a menos que você diga outro);
- 3 a 5 notícias, da mais importante para a menos, cada uma com o que aconteceu, a fonte pelo nome e quando;
- uma pergunta no fim: "Quer que eu aprofunde alguma?"

O resumo dura uns dois minutos. Peça "mais curto" para ouvir só as manchetes, ou "mais detalhado" para ouvir mais.

Duas regras que ele nunca quebra:

- **Sem fonte e data, não entra.** Se não achar a data, ele procura na própria página; se ainda faltar, diz "sem data confirmada".
- **Nada de notícia de memória.** Se o seu agente não consegue pesquisar na web, ele diz isso e oferece ler um texto que você colar. Ele nunca inventa notícia.

Em assuntos locais ele prefere fontes da sua região e da sua língua; em assuntos gerais, fontes internacionais. Fonte em outra língua é traduzida e reescrita para você, nunca lida no original.

## Idiomas

Inglês e português em tudo: esta página, as mensagens do programa e as instruções para o seu agente. Ele fala na língua da sua conversa, ou na que você pedir ("fala em francês"), em qualquer língua que a voz escolhida tenha. Cada língua pode ter a sua voz.

## Voz natural grátis: Kokoro (recomendado)

A voz do seu computador funciona, mas pode soar robótica. O Kokoro é o jeito grátis de ter uma voz natural: um modelo de voz aberto (licença Apache) que roda no seu próprio computador.

- **Grátis de verdade:** sem conta, sem chave, sem limite por mês.
- **Privado:** o texto nunca sai do seu computador, e funciona offline (sem internet).
- **Natural, em 9 idiomas:** inglês (EUA e Reino Unido), espanhol, francês, italiano, português (Brasil), hindi, japonês e chinês. [Ouça exemplos](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/SAMPLES.md).
- **A troca:** ele usa a força do seu computador. Num notebook sem placa de vídeo, uma resposta curta leva uns 15 a 20 segundos para ficar pronta, e um boletim de notícias de 2 minutos, cerca de um minuto e meio.

O tell-me-out-loud divide as configurações de voz com o voice-recap: se você configurar o Kokoro num, o outro também o usa.

**Já tem o Kokoro?** Diga ao seu agente: **"usa o meu Kokoro"**. Ele o encontra e toca um teste.

**Ainda não tem?** Escolha um dos dois caminhos abaixo. O seu agente pode fazer esses passos por você: é só pedir "instala o Kokoro para mim".

**Opção A: com Docker (um comando).** Se você tem o [Docker](https://www.docker.com/), este comando sobe o Kokoro como um pequeno servidor no seu computador (use a imagem `-gpu` com `--gpus all` se tiver placa Nvidia):

```bash
docker run -p 8880:8880 ghcr.io/remsky/kokoro-fastapi-cpu:latest
```

Depois diga ao seu agente: **"usa o meu Kokoro"**. Ele procura o servidor sozinho, passa a usá-lo, pergunta qual voz você prefere (por exemplo `pf_dora`, em português) e toca um teste. Funciona do mesmo jeito com qualquer servidor local que siga a API de voz da OpenAI; o endereço padrão é `http://127.0.0.1:8880/v1`.

**Opção B: com Python (sem Docker).**

1. Instale o pacote: `pip install -U kokoro-onnx`
2. Baixe os dois arquivos do modelo (uns 350 MB juntos) para uma mesma pasta: [`kokoro-v1.0.onnx`](https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/kokoro-v1.0.onnx) e [`voices-v1.0.bin`](https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/voices-v1.0.bin).
3. Salve este adaptador curto como `kokoro_adapter.py` na mesma pasta:

   ```python
   """Adapter for the kokoro-onnx package (works with tell-me-out-loud and voice-recap).

   Usage: python kokoro_adapter.py <model.onnx> <voices.bin>
   Reads one JSON request per line on stdin, writes a WAV file, answers "ok".
   """
   import json
   import sys
   import wave

   import numpy as np
   from kokoro_onnx import Kokoro

   kokoro = Kokoro(sys.argv[1], sys.argv[2])  # loaded once


   def say(text):
       sys.stdout.write(text + "\n")
       sys.stdout.flush()


   for raw in sys.stdin.buffer:
       try:
           req = json.loads(raw.decode("utf-8"))
           samples, rate = kokoro.create(
               req["text"],
               voice=req.get("voice") or "af_heart",
               speed=float(req.get("speed") or 1.0),
               lang=(req.get("lang") or "en-us").lower(),
           )
           pcm = (np.clip(samples, -1.0, 1.0) * 32767).astype("<i2")
           with wave.open(req["out"], "wb") as wav:
               wav.setnchannels(1)
               wav.setsampwidth(2)
               wav.setframerate(rate)
               wav.writeframes(pcm.tobytes())
           say("ok")
       except Exception as exc:
           say("error: " + str(exc).replace("\n", " ")[:300])
   ```

4. Diga ao seu agente: **"usa o meu Kokoro com o adaptador"**. Ele mostra o comando exato e espera o seu sim antes de gravá-lo no `config.json` (pasta `.voice-recap` dentro da sua pasta de usuário), assim:

   ```json
   {
     "provider": "local-command",
     "local": {
       "command": ["/caminho/para/python", "/caminho/para/kokoro_adapter.py", "/caminho/para/modelo.onnx", "/caminho/para/vozes.bin"]
     }
   }
   ```

Use o caminho completo do próprio `python` (`python.exe` no Windows). Arquivos `.bat` e `.cmd` são recusados no Windows. Depois escolha uma voz, por exemplo "usa a voz pf_dora".

### Outras vozes locais

**Outra voz (Piper, uma ferramenta sua)?** Qualquer programa serve se seguir três regras. O tell-me-out-loud o inicia uma vez por fala (um texto longo o inicia uma segunda vez, para o resto) e, para cada trecho do texto, escreve uma linha de JSON na entrada padrão dele: `{"text": "...", "out": "/caminho/arquivo.wav", "voice": "...", "lang": "pt-BR", "speed": 1.0}`. O programa grava um arquivo WAV em `out` e imprime uma linha: `ok` (ou `error: <motivo>`). Quando a entrada fecha, ele termina.

**Servidor com chave.** Se o seu servidor local pede chave, coloque-a em `LOCAL_TTS_API_KEY` (do mesmo jeito das outras chaves: arquivo `keys.env` ou variável de ambiente). A maioria dos servidores locais não pede.

**Textos longos.** Com voz local, um texto longo começa a ser falado quando a primeira parte fica pronta (um boletim de notícias de 2 minutos, uns 15 a 45 segundos num notebook sem placa de vídeo), e o resto é gerado enquanto toca. Pode haver uma pausa curta entre as partes quando o computador gera a voz mais devagar do que ela fala, e com um programa (não um servidor) mais alguns segundos depois da primeira parte, porque o programa começa de novo para o resto. Para voltar, diga "volta para a voz normal" (ou cite outro serviço de voz).

## Usar uma voz melhor (colocar uma chave)

Prefere grátis? O Kokoro (acima) dá uma voz natural sem chave nenhuma. A chave é para serviços de voz online.

A "chave" é como uma senha que deixa o tell-me-out-loud usar um serviço de voz com a sua conta. O agente faz tudo, menos colar a chave:

1. Diga ao seu agente: "Quero usar o MiniMax" (ou Google, ElevenLabs etc.).
2. Um arquivo pequeno abre sozinho (Bloco de Notas no Windows, TextEdit no Mac).
3. Cole a sua chave logo depois do sinal de `=`.
4. Salve com Ctrl+S (Cmd+S no Mac) e feche o arquivo.
5. Diga ao agente: "pronto". Ele escolhe uma voz e toca um teste.

**Nunca cole a chave no chat.** O histórico do chat fica guardado e vai para o provedor da sua IA. Se acontecer, crie uma chave nova e troque a antiga.

Onde pegar a chave:

- MiniMax: <https://platform.minimax.io/user-center/basic-information/interface-key>
- Google: <https://console.cloud.google.com/apis/credentials> (crie uma chave de API e ative a API Cloud Text-to-Speech)
- Gemini: <https://aistudio.google.com/apikey>
- ElevenLabs: <https://elevenlabs.io/app/api/api-keys>
- Mistral: <https://console.mistral.ai/api-keys>
- xAI: <https://console.x.ai/team/default/api-keys>

Se um serviço falhar (sem crédito, sem internet, chave errada), ele lê com a voz do seu computador e conta o motivo.

## Quais vozes existem

| Serviço de voz | Situação | Plano grátis | Observações |
|---|---|---|---|
| voz do computador (padrão) | testada no Windows | grátis, sem chave | A qualidade depende das vozes instaladas no seu computador. |
| Kokoro e outras vozes locais | testado com o Kokoro | grátis de verdade, sem chave | **Voz natural grátis recomendada.** Roda no seu computador, funciona offline, o texto nunca sai dele. Veja "Voz natural grátis: Kokoro". |
| MiniMax | testado | não | Pago. |
| Google (Chirp 3 HD) | testado | grande | Exige conta no Google Cloud com faturamento. |
| Gemini | experimental | sim, renova | No plano grátis o Google pode usar o seu texto para melhorar os produtos dele. Aceita dica de estilo. |
| ElevenLabs | experimental | pequeno | A melhor qualidade de áudio. |
| Mistral | experimental | não | Pago, o mais barato dos pagos. |
| xAI | experimental | não confirmado | Barato. |

Preços e planos grátis mudam: confira a página de cada serviço. **Experimental** quer dizer que foi feito a partir da documentação do serviço e testado sem internet, mas ainda não com uma chave de verdade; se falhar, o tell-me-out-loud volta para a voz do seu computador.

**Privacidade.** Com qualquer serviço que não seja a voz do seu computador ou uma voz local, o texto é enviado a esse serviço. Se o que você pede para ouvir parecer privado (um e-mail, um documento pessoal), o seu agente avisa uma vez e oferece a voz do computador. Ele nunca lê em voz alta chaves, senhas ou números de documento. Cada pedido também fica salvo como arquivo de áudio no seu próprio computador, na pasta `.voice-recap/out-loud` dentro da sua pasta de usuário; os últimos 5 são mantidos. Para apagar, apague essa pasta `out-loud`.

## Funciona muito bem com o voice-recap

O [voice-recap](https://github.com/alvarobatelli/voice-recap) é o projeto irmão: ele fala um resumo curto do trabalho que o seu agente acabou de fazer, sozinho depois de tarefas longas ou quando você pede. Os dois usam as mesmas configurações de voz, então se você configurou um, o outro já está pronto.

Quem responde a quê, com os dois instalados: um resumo do trabalho que o seu agente fez é do voice-recap; qualquer outra coisa que você queira ouvir é do tell-me-out-loud. Use o voice-recap 0.4.0 ou mais novo, para o resumo automático dele não cortar uma leitura longa no meio.

## Se algo não funcionar

- **Não ouço nada no Linux.** Peça ao seu agente para instalar uma voz e um tocador de som (`espeak-ng` e um entre `paplay`, `aplay` ou `ffplay`).
- **"node: command not found".** Instale o Node.js 18 ou mais novo, em nodejs.org.
- **Um serviço de voz falha.** Diga ao agente: "confira o meu serviço de voz". Enquanto isso você ouve a voz do computador.
- **Sem voz na minha língua.** No Windows, adicione uma em Configurações, Hora e idioma, Fala (Gerenciar vozes). Essas vozes mais novas só são usadas se o PowerShell 7 estiver instalado (grátis, <https://aka.ms/powershell>); o tell-me-out-loud usa ele sozinho quando está lá.

## Para quem é técnico

**Instalar por um terminal.** Os mesmos dois passos do chat, um comando por linha (rode um depois do outro):

```bash
claude plugin marketplace add alvarobatelli/tell-me-out-loud
claude plugin install tell-me-out-loud@tell-me-out-loud
```

Depois abra uma nova sessão do Claude Code (ou rode `/reload-plugins` numa já aberta).

**Outras formas de instalar.** `npx skills add alvarobatelli/tell-me-out-loud` (sem o `-g`, instala só no projeto atual; o instalador `skills` pede Node 22.20 ou mais novo, o tell-me-out-loud em si roda no Node 18). Ou copie à mão a pasta `skills/tell-me-out-loud` para a pasta de skills do seu agente. Não há ganchos (hooks): ele nunca começa sozinho.

**Pasta de configuração compartilhada.** As configurações e as chaves ficam em `~/.voice-recap` (defina `VOICE_RECAP_HOME` para usar outra pasta), a mesma pasta do voice-recap, então uma configuração serve aos dois. As gravações do tell-me-out-loud vão para a subpasta `out-loud` (os últimos 5 pedidos, qualquer que seja o `keep_audio` do voice-recap, que nunca é alterado) e o "repete" toca o último pedido deste projeto, nunca o último resumo do voice-recap. Cada pedido falado também grava o `spoke.json`, então o voice-recap 0.4.0 ou mais novo não interrompe uma leitura longa com o resumo automático dele.

**O motor de voz é uma cópia.** A síntese, a reprodução, as configurações e os serviços de voz são copiados byte a byte do voice-recap por `node tools/sync-engine.mjs <pasta do repositório do voice-recap>`, que também grava `skills/tell-me-out-loud/scripts/engine-manifest.json` (a versão de origem e um sha256 de cada arquivo). Um teste falha se um arquivo copiado for editado à mão. Melhorias do motor entram primeiro no voice-recap e depois são copiadas para cá (esta versão precisa do motor do voice-recap 0.5.0). As mensagens (`lib/i18n.mjs`), a linha de comando (`lib/cli.mjs`) e o script de entrada são próprios deste projeto.

**Limites.** Até 6.000 caracteres (uns 5 a 6 minutos) por pedido; textos mais longos são encurtados pelo agente ou lidos em partes.

**Chaves como variáveis de ambiente.** No lugar do arquivo `keys.env`, dá para definir `GEMINI_API_KEY`, `ELEVENLABS_API_KEY`, `MINIMAX_API_KEY`, `GOOGLE_API_KEY` (ou `GOOGLE_APPLICATION_CREDENTIALS`, o caminho de um arquivo JSON de conta de serviço), `MISTRAL_API_KEY` ou `XAI_API_KEY`. O arquivo vence. O `config show` diz de onde vem cada chave. Um servidor local que pede chave usa a `LOCAL_TTS_API_KEY` (opcional).

**Comandos.** `node skills/tell-me-out-loud/scripts/tell-me-out-loud.mjs <comando>`:

| Comando | O que faz |
|---|---|
| `speak [--lang xx] [--provider p] [--voice v]` | lê o texto da entrada padrão e fala; `--provider` e `--voice` valem só para este pedido |
| `repeat` | toca de novo o último pedido, sem nova síntese |
| `stop` | para o áudio |
| `voices [--provider p] [--lang xx]` | lista as vozes |
| `config show` / `config set <campo> <valor>` | mostra ou muda a configuração (a chave aparece só como configured ou missing; o endereço e o modelo da voz local são `local.url` e `local.model`, e o comando do programa local nunca aparece) |
| `config detect-local` | procura um servidor de voz local no endereço de costume e não salva nada |
| `key <provedor> [--lang xx]` | abre o `keys.env` no seu editor |
| `test [--provider p] [--lang xx]` | fala uma frase de teste |

Opção desconhecida é recusada com uma mensagem, nunca ignorada.

**Testes e CI.** `node --test` (nada para instalar, sem rede). O GitHub Actions roda no Windows e no Linux com Node 18, 20, 22 e 24 a cada push e pull request. A checagem no macOS (Node 22) roda só quando iniciada à mão.

## Apoie

O tell-me-out-loud é grátis e sempre vai ser. Se ele foi útil, você pode me pagar um café:

[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?logo=buymeacoffee&logoColor=000)](https://buymeacoffee.com/alvarobatelli)

## Licença

MIT. Veja [LICENSE](LICENSE).
