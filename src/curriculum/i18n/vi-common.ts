// Centrally-translated strings shared across many days, so they are translated
// once rather than per day: phase titles, the templated 8-hour schedule labels,
// and the two shared completion lines appended to (almost) every day.

// Phase titles/descriptions, keyed by phase number (1..6). Matches index.ts.
export const viPhases: Record<number, { title: string; description: string }> = {
  1: {
    title: "Backend, Xác thực, Bảo mật & Nền tảng LLM",
    description:
      "Kỹ thuật backend, xác thực, bảo mật và nền tảng LLM. Xây nền tảng chuyên nghiệp mà mọi hệ thống AI đều đứng trên đó.",
  },
  2: {
    title: "Function Calling, Công cụ & Vòng lặp Agent",
    description:
      "Function calling, thực thi công cụ và vòng lặp agent. Biến một mô hình thành thứ có thể hành động.",
  },
  3: {
    title: "Embeddings, Vector Database, RAG & Đánh giá",
    description:
      "Embeddings, vector database, Retrieval-Augmented Generation (RAG) và đánh giá bài bản.",
  },
  4: {
    title: "Kiến trúc Agent, Bộ nhớ, MCP & Quy trình nhiều bước",
    description:
      "Kiến trúc agent, bộ nhớ, Model Context Protocol và quy trình nhiều bước có phê duyệt của con người.",
  },
  5: {
    title: "Phát triển ứng dụng Shopify & Tích hợp AI",
    description:
      "Phát triển ứng dụng Shopify, các API Shopify và tích hợp AI trên một nền tảng thương mại thực tế.",
  },
  6: {
    title: "Kỹ thuật vận hành, Observability, Triển khai & Portfolio",
    description:
      "Kỹ thuật vận hành sản phẩm, observability cho AI, triển khai, portfolio và chuẩn bị phỏng vấn.",
  },
};

// The two shared completion lines (see authoring.ts baseCompletion), mapped by
// exact English text so they translate wherever they appear.
export const viBaseCompletion: Record<string, string> = {
  "All code written today compiles/runs with no errors and is committed to the course repo with a descriptive message.":
    "Toàn bộ code viết hôm nay biên dịch/chạy không lỗi và đã được commit vào repo khóa học kèm message mô tả rõ ràng.",
  "You can explain today's core concept out loud in 2–3 minutes, in English, using the correct technical terminology.":
    "Bạn có thể trình bày miệng khái niệm cốt lõi của hôm nay trong 2–3 phút, bằng tiếng Anh, dùng đúng thuật ngữ kỹ thuật.",
};

// The templated schedule labels (see types.ts defaultSchedule / implementationHeavySchedule).
// The theory block embeds the topic, so it is rebuilt from the translated topic;
// the rest are fixed phrases mapped by exact English text.
const viScheduleFixed: Record<string, string> = {
  "Official documentation and worked examples": "Tài liệu chính thức và ví dụ mẫu",
  "Guided coding exercises": "Bài tập lập trình có hướng dẫn",
  "Independent implementation (daily deliverable)": "Tự triển khai (sản phẩm nộp hằng ngày)",
  "Review, knowledge assessment and technical English":
    "Ôn tập, kiểm tra kiến thức và tiếng Anh chuyên ngành",
  "Review and knowledge assessment": "Ôn tập và kiểm tra kiến thức",
};

export function viScheduleLabel(enLabel: string, activity: string, topicVi: string): string {
  if (activity === "theory") return `Lý thuyết & khái niệm: ${topicVi}`;
  return viScheduleFixed[enLabel] ?? enLabel;
}
