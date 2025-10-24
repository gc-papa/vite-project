import { createError, defineEventHandler, readBody } from 'h3'

type ChatMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string
}

type ChatRequestBody = {
  messages: ChatMessage[]
  maxCompletionTokens?: number
  temperature?: number
  topP?: number
  frequencyPenalty?: number
  presencePenalty?: number
}

export default defineEventHandler(async (event) => {
  const { azureOpenAi } = useRuntimeConfig()

  if (!azureOpenAi?.apiKey || !azureOpenAi?.endpoint || !azureOpenAi?.deployment || !azureOpenAi?.apiVersion) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Azure OpenAI configuration is incomplete.'
    })
  }

  const body = await readBody<ChatRequestBody>(event)

  if (!body?.messages?.length) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Request must include at least one message.'
    })
  }

  const requestPayload = {
    messages: body.messages,
    max_completion_tokens: body.maxCompletionTokens ?? 512,
    temperature: body.temperature ?? 1,
    top_p: body.topP ?? 1,
    frequency_penalty: body.frequencyPenalty ?? 0,
    presence_penalty: body.presencePenalty ?? 0,
    model: azureOpenAi.deployment
  }

  const requestUrl = `${azureOpenAi.endpoint}/openai/deployments/${azureOpenAi.deployment}/chat/completions?api-version=${azureOpenAi.apiVersion}`

  try {
    const azureResponse = await $fetch(requestUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${azureOpenAi.apiKey}`
      },
      body: requestPayload
    })

    return azureResponse
  } catch (error: unknown) {
    console.error('Azure OpenAI request failed', error)

    throw createError({
      statusCode: 502,
      statusMessage: 'Failed to fetch completion from Azure OpenAI.'
    })
  }
})
