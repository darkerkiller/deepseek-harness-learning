import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import { defineTool } from '@deepseek-ai/dsh-tools'

export const name = 'greet-tool'

export interface Config {
  greeting: string
  maxRetries: number
  verbose?: boolean
}

export const Config: Schema<Config> = Schema.object({
  greeting: Schema.string().default('Hello'),
  maxRetries: Schema.number().default(3),
  verbose: Schema.boolean().default(false),
})

export const inject = ['tools']

export function apply(ctx: Context, config: Config) {
  console.log(`[greet-tool] greeting: ${config.greeting}`)
  console.log(`[greet-tool] maxRetries: ${config.maxRetries}`)
  console.log(`[greet-tool] verbose: ${config.verbose}`)

  ctx.tools.register(defineTool({
    name: 'greet',

    description: 'Greet someone by name.',

    parameters: {
      name: {
        type: 'string',
        required: true,
        description: 'The name to greet',
      },
    },

    output: {
      schema: { type: 'string' },
      render: (_args, value) => [
        {
          type: 'text',
          text: value,
        },
      ],
    },

    async execute(args) {
      return `${config.greeting}, ${args.name}!`
    },
  }))
}