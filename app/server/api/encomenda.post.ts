// server/api/encomenda.post.ts
import { Resend } from 'resend'

interface Faixa {
  posicao: number
  titulo: string
  artista?: string
}

interface EncomendaBody {
  clienteNome: string
  tipoOrigem: 'playlist_url' | 'manual'
  urlOrigem?: string
  faixas?: Faixa[]
}

export default defineEventHandler(async (event) => {
  const body = await readBody<EncomendaBody>(event)

  // Validação estrita
  if (!body.clienteNome || (body.tipoOrigem === 'playlist_url' && !body.urlOrigem)) {
    throw createError({ statusCode: 400, statusMessage: 'Dados inválidos.' })
  }

  // Captura as variáveis de ambiente de forma compatível com Cloudflare Workers
  const config = useRuntimeConfig(event)
  const apiKey = config.resendApiKey || process.env.RESEND_API_KEY

  if (!apiKey) {
    throw createError({ statusCode: 500, statusMessage: 'Configuração do servidor ausente.' })
  }

  const resend = new Resend(apiKey)
  const textoEmail = formatarMensagemPedido(body)

  try {
    // Disparo do e-mail
    const data = await resend.emails.send({
      from: 'FastForward Mídia Física <onboarding@resend.dev>',
      to: 'seu-email-pessoal@gmail.com',
      subject: `Nova Encomenda de Fita - ${body.clienteNome}`,
      text: textoEmail,
    })

    return { success: true, id: data?.id }
  } catch (error) {
    console.error('Erro no Resend:', error)
    throw createError({ statusCode: 500, statusMessage: 'Falha ao enviar e-mail.' })
  }
})

function formatarMensagemPedido(body: EncomendaBody): string {
  let msg = `Nova encomenda recebida!\n\n`
  msg += `Cliente: ${body.clienteNome}\n`

  if (body.tipoOrigem === 'playlist_url') {
    msg += `Tipo: URL Externa\nURL: ${body.urlOrigem}\n`
  } else {
    msg += `Tipo: Lista Manual\nFaixas:\n`
    body.faixas?.forEach(f => {
      msg += `  ${f.posicao}. ${f.titulo} ${f.artista ? `- ${f.artista}` : ''}\n`
    })
  }
  return msg
}