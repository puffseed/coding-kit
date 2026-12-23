/** 宿主垫片（预览应用）：AI 客户端（testChatCompletion 空实现；签名对齐消费方传入连接配置） */
export async function testChatCompletion(_payload: unknown): Promise<never> {
  throw new Error('预览应用无 AI 客户端')
}

export default {
  testChatCompletion,
}
