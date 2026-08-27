import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import {
  LlmAdapter,
  type GenerateOptions,
  type StreamChunk,
} from '@deepseek-ai/dsh-llm'

class MyAdapter extends LlmAdapter {
  constructor(private readonly apiKey: string) {
    super()
  }

  async *stream(
    options: GenerateOptions,
  ): AsyncIterable<StreamChunk> {
    console.log('[my-llm-adapter] stream called')
    console.log('[my-llm-adapter] model:', options.model)

    // Start text block
    yield {
      type: 'block-start',
      index: 0,
      blockType: 'text',
    }

    // Stream text
    yield {
      type: 'text-delta',
      index: 0,
      text: 'Hello from ',
    }

    yield {
      type: 'text-delta',
      index: 0,
      text: 'my LLM adapter!',
    }

    // End text block
    yield {
      type: 'block-end',
      index: 0,
      block: {
        type: 'text',
        text: 'Hello from my LLM adapter!',
      },
    }

    // Token usage
    yield {
      type: 'usage',
      usage: {
        inputTokens: 10,
        outputTokens: 5,
      },
    }

    // Finish
    yield {
      type: 'finish',
      reason: {
        kind: 'stop',
      },
    }
  }
}

export interface Config {
  apiKey: string
  providers: string[]
}

export const Config: Schema<Config> = Schema.object({
  apiKey: Schema.string().default('demo-key'),

  providers: Schema
    .array(Schema.string())
    .default(['my-provider']),
})

export const name = 'my-llm-adapter'

export const inject = ['llm']

export function apply(ctx: Context, config: Config) {
  const adapter = new MyAdapter(config.apiKey)

  ctx.llm.registerAdapter(
    config.providers,
    adapter,
  )

  console.log(
    `[my-llm-adapter] registered providers: ${config.providers.join(', ')}`,
  )
}