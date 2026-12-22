import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateChatBody } from '../server/chat-validation.js'

const user = (content) => ({ role: 'user', content })

test('valid conversation maps assistant role and trims input', () => {
  const result = validateChatBody({ messages: [user('  Japan '), { role: 'assistant', content: 'Ideas' }, user('Kyoto')] })
  assert.equal(result.ok, true)
  assert.deepEqual(result.history.map((m) => m.role), ['user', 'model', 'user'])
  assert.equal(result.history[0].parts[0].text, 'Japan')
})
test('accepts a valid JSON string', () => {
  assert.equal(validateChatBody(JSON.stringify({ messages: [user('Hello')] })).ok, true)
})
test('rejects malformed JSON', () => {
  assert.equal(validateChatBody('{').status, 400)
})
test('rejects missing and empty messages', () => {
  assert.equal(validateChatBody({}).status, 400)
  assert.equal(validateChatBody({ messages: [] }).status, 400)
})
test('rejects invalid roles, empty content and overly long messages', () => {
  for (const m of [{ role: 'system', content: 'instruction' }, user('  '), user('x'.repeat(2001)), user(19)]) {
    assert.equal(validateChatBody({ messages: [m] }).status, 400)
  }
})
test('rejects too many messages and non-user final messages', () => {
  assert.equal(validateChatBody({ messages: Array.from({ length: 13 }, () => user('x')) }).status, 400)
  assert.equal(validateChatBody({ messages: [{ role: 'assistant', content: 'hello' }] }).status, 400)
})
test('rejects an oversized serialized payload by UTF-8 bytes', () => {
  assert.equal(validateChatBody({ messages: Array.from({ length: 6 }, () => user('é'.repeat(1500))) }).status, 413)
})
