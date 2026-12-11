import type { DayVI } from "./types.js";

// Vietnamese overlay for daily content, keyed by day number (1..180).
// Code in examples is intentionally NOT translated. Arrays are index-aligned
// with the English source; any missing field falls back to English.
// Filled in batches, week by week.
export const viDays: Record<number, DayVI> = {
  1: {
    topic: "Thiết lập dự án TypeScript & Node.js chuyên nghiệp",
    summary:
      "Dựng một dự án TypeScript + Node hiện đại, cấu hình strict, với bộ công cụ mà mọi ngày học sau đều giả định đã có.",
    prerequisites: ["Cú pháp JavaScript cơ bản (biến, hàm, object, mảng)"],
    objectives: [
      "Khởi tạo một dự án Node với ES modules và tsconfig cấu hình strict, và giải thích được từng tùy chọn compiler quan trọng.",
      "Chạy TypeScript trực tiếp bằng tsx và hiểu nó khác gì so với biên dịch bằng tsc.",
      "Tổ chức dự án thành src/, scripts và config theo cách có thể mở rộng lên một codebase lớn.",
      "Mô tả vì sao kiểu dữ liệu strict loại bỏ cả một lớp lỗi runtime trong các backend AI.",
    ],
    theory: [
      {
        heading: "Vì sao dùng TypeScript cho backend AI",
        body: "Hệ thống AI truyền dữ liệu có cấu trúc qua rất nhiều ranh giới — HTTP request, dòng dữ liệu trong database, tham số tool của LLM, payload vector. TypeScript mã hóa hình dạng (shape) của dữ liệu đó ngay tại thời điểm biên dịch, nên một field gõ sai (ví dụ `message` thay vì `messages`) sẽ lỗi trước khi lên production. Bạn đánh đổi một chút công sức thiết lập để giảm mạnh một lớp lỗi runtime vốn rất tốn kém khi debug trong pipeline AI thực tế.",
      },
      {
        heading: "tsc và tsx thực sự hoạt động thế nào",
        body: "`tsc` kiểm tra kiểu và sinh ra JavaScript; kiểu bị xóa hoàn toàn khi sinh mã (không tồn tại lúc runtime). `tsx` dùng esbuild để biên dịch tức thì và chạy ngay, bỏ qua kiểm tra kiểu để nhanh. Mẫu chuyên nghiệp là: phát triển/chạy bằng `tsx`, và chạy `tsc --noEmit` riêng (trong CI) như một cổng kiểm tra kiểu. Nhầm lẫn hai cái này dẫn tới tình huống 'chạy được nhưng CI vẫn fail'.",
      },
      {
        heading: "Những lỗi thiết lập thường gặp",
        body: "Tắt `strict` (giấu đi các lỗi null), trộn lẫn CommonJS và ESM (bẫy interop giữa `require`/`import`), và quên `moduleResolution: Bundler/NodeNext` khiến các import có đuôi `.js` không phân giải được. Trong ESM + NodeNext, bạn import file cục bộ bằng hậu tố `.js` dù file thực tế là `.ts`.",
      },
    ],
    examples: [
      {
        title: "Một tsconfig strict tối giản",
        explanation:
          "`strict:true` bật kiểm tra null và nhiều thứ khác; `noEmit` nghĩa là tsc chỉ kiểm tra kiểu trong khi tsx mới là thứ chạy code.",
      },
      {
        title: "Một entry point có kiểu, chạy bằng tsx",
        explanation:
          "Không có bước build: tsx biên dịch và thực thi trực tiếp — đây là cách bạn sẽ chạy mọi script trong khóa học này.",
      },
    ],
    resources: [
      { section: "Đọc 'The Basics' và 'Everyday Types'." },
      { section: "Lướt qua phần tham khảo; tập trung vào strict, module, moduleResolution, target." },
      { section: "Đọc 'Introduction to Node.js' và phần modules." },
    ],
    exercises: [
      {
        title: "Dựng repo cho khóa học",
        problem:
          "Tạo dự án bạn sẽ dùng suốt khóa học: một repo Node + TypeScript strict chạy được bằng tsx.",
        requirements: [
          "npm init, cài typescript + tsx + @types/node làm dev dependency",
          "Tạo một tsconfig.json cấu hình strict",
          "Thêm npm script `dev` chạy src/index.ts bằng tsx",
          "Commit vào git",
        ],
        expectedOutput: "`npm run dev` in ra một lời chào; `npx tsc --noEmit` báo không lỗi.",
        completionCriteria: ["Repo chạy được với tsx", "tsc --noEmit vượt qua", "Đã có commit đầu tiên"],
        hints: [
          'Dùng "type": "module" trong package.json để bật ESM',
          "Import file cục bộ bằng đuôi .js ngay cả từ file .ts",
        ],
      },
      {
        title: "Phá rồi sửa tính strict",
        problem:
          "Viết một hàm có thể trả về undefined, gọi nó một cách thiếu an toàn, quan sát lỗi strict; sau đó sửa lại.",
        requirements: [
          "Viết một phép tra cứu trên object có thể không có key",
          "Dùng giá trị mà không kiểm tra (để thấy lỗi)",
          "Sửa bằng kiểm tra điều kiện hoặc optional chaining",
        ],
        expectedOutput: "Bạn mô tả được chính xác tùy chọn strict nào đã bắt được lỗi.",
        completionCriteria: ["Bạn tái hiện được lỗi strictNullChecks", "Bạn sửa được và giải thích được cách sửa"],
        hints: [
          "Thử index vào một Record bằng key có thể không tồn tại",
          "strictNullChecks là tùy chọn cảnh báo truy cập giá trị có thể undefined",
        ],
      },
    ],
    questions: [
      {
        prompt:
          "Kiểu TypeScript sẽ ra sao lúc runtime, và vì sao điều đó quan trọng khi kiểm tra tham số tool của LLM?",
        answer:
          "Kiểu bị xóa lúc biên dịch — chúng không tồn tại lúc runtime. Vì vậy không thể chỉ dựa vào TypeScript để kiểm tra dữ liệu đi qua ranh giới runtime (body HTTP, tham số tool của LLM). Bạn cần thêm một bộ kiểm tra runtime (ví dụ Zod) bên cạnh kiểu lúc biên dịch.",
      },
      {
        prompt: "Khác biệt giữa chạy code bằng tsx so với tsc là gì?",
        answer:
          "tsx biên dịch bằng esbuild và chạy ngay mà không kiểm tra kiểu (vòng lặp phát triển nhanh). tsc kiểm tra kiểu và (tùy chọn) sinh ra JS. Cấu hình chuẩn là chạy bằng tsx và dùng `tsc --noEmit` làm cổng kiểm tra kiểu riêng.",
      },
      {
        prompt:
          "Import `import { foo } from './util'` của bạn không phân giải được dưới NodeNext/ESM. Cách sửa khả dĩ là gì?",
        answer:
          "Thêm đuôi `.js`: `import { foo } from './util.js'`. Dưới ESM + NodeNext, import tương đối yêu cầu đuôi file tường minh, và bạn dùng `.js` dù mã nguồn là `.ts`.",
      },
    ],
    deliverable: {
      title: "Khung sườn repository cho khóa học",
      description:
        "Một repo Node + TypeScript strict đã commit, chạy được bằng tsx và vượt qua `tsc --noEmit`. Đây là repo mà mọi ngày sau đều xây tiếp lên.",
    },
    completion: [
      "Repo tồn tại trong git với tsconfig cấu hình strict.",
      "`npm run dev` thực thi một file TypeScript qua tsx.",
      "`npx tsc --noEmit` vượt qua với 0 lỗi.",
    ],
  },

  2: {
    topic: "Runtime của Node.js: Event Loop, Promises & async/await",
    summary:
      "Hiểu cách Node chạy code bất đồng bộ để backend AI của bạn không bao giờ bị nghẽn hay rò rỉ unhandled rejection.",
    prerequisites: ["Thiết lập dự án ngày 1", "Hàm và callback trong JS"],
    objectives: [
      "Giải thích được event loop đơn luồng và vai trò của hàng đợi microtask.",
      "Chuyển code bất đồng bộ kiểu callback sang Promise và async/await một cách đúng đắn.",
      "Xử lý lỗi trong code bất đồng bộ bằng try/catch và tránh unhandled rejection.",
      "Chạy song song các tác vụ bất đồng bộ độc lập bằng Promise.all và biết khi nào không nên.",
    ],
    theory: [
      {
        heading: "Event loop và microtask",
        body: "Node chạy JS của bạn trên một luồng duy nhất. Chặn luồng đó (một vòng lặp đồng bộ dài) sẽ đóng băng cả server — mọi request đều treo. Tác vụ I/O (mạng, ổ đĩa, gọi API LLM) được chuyển ra ngoài và phần tiếp theo của nó được xếp vào hàng đợi. Promise đã resolve sẽ lên lịch microtask, chạy trước macrotask kế tiếp (timer, callback I/O). Đó là lý do `await` cho phép một request chờ một lời gọi LLM trong khi các request khác vẫn được phục vụ.",
      },
      {
        heading: "Promise và async/await",
        body: "Promise là một giá trị sẽ tồn tại về sau (pending → fulfilled/rejected). Hàm `async` trả về Promise; `await` tạm dừng hàm (không phải luồng) cho tới khi Promise hoàn tất. `await` bên trong vòng lặp sẽ nối tiếp các lời gọi; thu thập Promise rồi `Promise.all` chúng sẽ chạy song song — rất quan trọng khi fan-out nhiều lời gọi LLM hay DB.",
      },
      {
        heading: "Unhandled rejection và await tuần tự",
        body: "Quên `await` hoặc quên bắt một Promise bị rejected sẽ làm Node hiện đại crash. `await` bên trong vòng `for` khi các lời gọi độc lập nhau sẽ nhân lên độ trễ một cách vô ích (ví dụ 5 lời gọi embedding × 300ms = 1.5s thay vì 300ms khi dùng Promise.all).",
      },
    ],
    examples: [
      {
        title: "Bất đồng bộ song song so với tuần tự",
        explanation:
          "Dùng Promise.all khi các lời gọi không phụ thuộc nhau — thường gặp khi gộp lô embedding hoặc tool call.",
      },
    ],
    resources: [
      { section: "Đọc 'The Node.js Event Loop' và 'Overview of Blocking vs Non-Blocking'." },
      { section: "Đọc hướng dẫn 'Using Promises' và 'async/await'." },
    ],
    exercises: [
      {
        title: "Promisify và chạy song song",
        problem:
          "Cho một hàm mô phỏng lời gọi I/O 300ms, lấy 5 phần tử theo cả cách tuần tự lẫn song song và đo chênh lệch.",
        requirements: [
          "Viết một mock fetch dựa trên độ trễ",
          "Đo thời gian tuần tự bằng await trong vòng lặp",
          "Đo thời gian song song bằng Promise.all",
          "In ra cả hai khoảng thời gian",
        ],
        expectedOutput: "Tuần tự ≈1500ms, song song ≈300ms, in ra bằng console.time.",
        completionCriteria: ["In được cả hai số đo thời gian", "Bạn giải thích được khoảng chênh bằng event loop"],
        hints: ["Dùng `new Promise((r) => setTimeout(r, 300))`", "console.time/console.timeEnd để đo"],
      },
      {
        title: "Bắt rejection",
        problem:
          "Cố ý kích hoạt một unhandled rejection, quan sát cảnh báo/crash của tiến trình, rồi sửa bằng xử lý lỗi đúng cách.",
        requirements: [
          "Tạo một hàm async ném lỗi",
          "Gọi nó mà không bắt lỗi (quan sát)",
          "Bọc lời gọi trong try/catch",
        ],
        expectedOutput: "Phiên bản có xử lý in ra một thông báo lỗi thân thiện và tiến trình thoát sạch sẽ.",
        completionCriteria: ["Bạn tái hiện được unhandled rejection", "Bạn xử lý được bằng try/catch"],
        hints: ["process.on('unhandledRejection') có thể hiện cảnh báo", "await trong try, xử lý trong catch"],
      },
    ],
    questions: [
      {
        prompt: "`await` có chặn luồng Node không? Giải thích.",
        answer:
          "Không. `await` tạm treo hàm async và trả quyền điều khiển về event loop, nên công việc khác (các request khác) vẫn tiếp tục. Chỉ code đồng bộ tốn CPU mới chặn luồng đơn.",
      },
      {
        prompt: "Khi nào nên dùng Promise.all thay vì await trong vòng lặp?",
        answer:
          "Khi các thao tác bất đồng bộ độc lập với nhau. Promise.all chạy chúng song song, thu gọn tổng độ trễ xuống xấp xỉ lời gọi chậm nhất thay vì tổng của tất cả.",
      },
      {
        prompt:
          "Server của bạn ngừng phản hồi khi một request chạy một phép biến đổi JSON đồng bộ nặng trên payload 50MB. Vì sao, và một cách khắc phục?",
        answer:
          "Công việc đồng bộ chặn luồng event loop duy nhất nên không request nào khác được phục vụ. Cách sửa: stream/chia nhỏ công việc, chuyển sang worker thread, hoặc tránh phép biến đổi đồng bộ nặng đó.",
      },
    ],
    deliverable: {
      title: "Script benchmark bất đồng bộ",
      description:
        "Một script đã commit minh họa bất đồng bộ tuần tự so với song song, có đo thời gian và xử lý lỗi đúng cách.",
    },
    completion: [
      "Script cho thấy chênh lệch thời gian tuần tự so với song song.",
      "Đã tái hiện rồi xử lý được unhandled rejection.",
      "Bạn giải thích được microtask so với macrotask.",
    ],
  },

  3: {
    topic: "Nền tảng HTTP & REST",
    summary:
      "Học giao thức mà mọi API và dịch vụ AI đều nói: method, status code, header và các quy ước REST.",
    prerequisites: ["Ngày 1–2"],
    objectives: [
      "Mô tả chu trình request/response của HTTP và ý nghĩa các method phổ biến (GET, POST, PUT, PATCH, DELETE).",
      "Chọn đúng status code cho thành công, lỗi phía client và lỗi phía server.",
      "Giải thích vai trò của header (Content-Type, Authorization) và tính idempotent.",
      "Ánh xạ các thao tác CRUD lên URL tài nguyên theo chuẩn REST.",
    ],
    theory: [
      {
        heading: "Mô hình request/response",
        body: "HTTP là phi trạng thái (stateless): mỗi request mang theo mọi thứ server cần (URL, method, header, body). Một response mang theo status code, header và body. Tính phi trạng thái là lý do token xác thực đi kèm mọi request và là lý do mở rộng theo chiều ngang hoạt động được — bất kỳ server nào cũng xử lý được bất kỳ request nào.",
      },
      {
        heading: "Method, status code, idempotency",
        body: "GET đọc (an toàn, idempotent), POST tạo (không idempotent), PUT thay thế (idempotent), PATCH cập nhật một phần, DELETE xóa (idempotent). Các nhóm status: 2xx thành công, 3xx chuyển hướng, 4xx lỗi client (400 bad request, 401 chưa xác thực, 403 bị cấm, 404 không tìm thấy, 409 xung đột, 429 quá nhiều request), 5xx lỗi server. Idempotent nghĩa là lặp lại request cho cùng kết quả — thiết yếu để retry an toàn các lời gọi LLM/mạng chập chờn.",
      },
      {
        heading: "REST cho dịch vụ AI",
        body: "Hầu hết API của LLM và Shopify đều là API HTTP(S) dạng JSON. Nắm status code giúp bạn xây logic retry đúng: retry 429/503 có backoff, không bao giờ retry mù một lỗi 400 không idempotent.",
      },
    ],
    examples: [
      {
        title: "Bố cục tài nguyên theo chuẩn REST",
        explanation:
          "Danh từ nằm trong URL, động từ thể hiện bằng method HTTP. Bạn sẽ xây đúng kiểu này ở Ngày 26.",
      },
    ],
    resources: [
      { section: "Đọc phần tổng quan HTTP." },
      { section: "Lướt qua danh sách status code đầy đủ; thuộc lòng những mã phổ biến." },
      { section: "Xem các phần Methods và Headers." },
    ],
    exercises: [
      {
        title: "Phân loại status code",
        problem:
          "Với 8 tình huống (thiếu token, route không tồn tại, lỗi validation, vượt rate limit, v.v.), chọn đúng status code và lý giải.",
        requirements: ["Liệt kê 8 tình huống", "Gán một status code cho mỗi cái", "Một câu lý giải cho mỗi cái"],
        expectedOutput: "Một bảng tình huống → mã → lý do mà người review đồng ý.",
        completionCriteria: ["Cả 8 mã đều hợp lý", "Phân biệt đúng 401 và 403"],
        hints: ["401 = bạn là ai?; 403 = tôi biết bạn, nhưng không được phép", "429 = quá nhiều request"],
      },
      {
        title: "Thiết kế bề mặt REST",
        problem: "Thiết kế các endpoint REST cho một app ghi chú đơn giản (CRUD + tìm kiếm) trên giấy.",
        requirements: ["URL tài nguyên cho CRUD", "Một endpoint tìm kiếm có query param", "Đúng method và status code thành công"],
        expectedOutput: "Một bảng endpoint gồm method, path và status code cho mỗi cái.",
        completionCriteria: ["Dùng danh từ + method, không dùng động từ trong URL", "Tìm kiếm dùng query string"],
        hints: ["GET /notes?query=... để tìm kiếm", "201 cho tạo, 204 cho xóa"],
      },
    ],
    questions: [
      {
        prompt: "Vì sao tính phi trạng thái của HTTP lại quan trọng cho việc mở rộng backend AI?",
        answer:
          "Vì mỗi request tự chứa đầy đủ thông tin, bất kỳ instance server nào cũng xử lý được bất kỳ request nào, nên bạn có thể thêm instance sau một bộ cân bằng tải mà không cần chia sẻ trạng thái session trong bộ nhớ.",
      },
      {
        prompt: "Những status code nào an toàn để retry tự động, và vì sao?",
        answer:
          "Các lỗi server/giới hạn tạm thời trên request idempotent — 429 và 503 (và thường là 502/504) kèm backoff. Tránh retry tự động các lỗi 4xx như 400/401/409, vì chúng báo rằng bản thân request đã sai.",
      },
      {
        prompt: "Một client gửi token nhưng vẫn bị từ chối với 403. Điều đó cho bạn biết gì?",
        answer:
          "Người dùng đã được xác thực (token hợp lệ, nếu không sẽ là 401) nhưng không được phép thực hiện hành động/truy cập tài nguyên này — là vấn đề phân quyền, không phải vấn đề đăng nhập.",
      },
    ],
    deliverable: {
      title: "Bảng tra cứu HTTP/REST",
      description:
        "Một bản cheat sheet markdown một trang đã commit: method, status code, idempotency và một bố cục tài nguyên REST mẫu, viết bằng lời của chính bạn.",
    },
    completion: [
      "Cheat sheet phân biệt 401 với 403 và liệt kê các mã có thể retry.",
      "Bố cục tài nguyên REST dùng danh từ + method.",
      "Đã commit vào repo.",
    ],
  },

  4: {
    topic: "Xây REST API với Express: Routing & Middleware",
    summary:
      "Tạo server HTTP đầu tiên của bạn với Express — route, pipeline middleware và xử lý JSON.",
    prerequisites: ["HTTP/REST ngày 3"],
    objectives: [
      "Tạo một server Express với các route handler có kiểu cho một tài nguyên.",
      "Giải thích pipeline middleware và viết middleware tùy chỉnh.",
      "Phân tích body JSON và trả về đúng status code cùng response JSON.",
      "Tổ chức route thành các router để dễ bảo trì.",
    ],
    theory: [
      {
        heading: "Express như một pipeline middleware",
        body: "Một ứng dụng Express là chuỗi hàm có thứ tự `(req, res, next)`. Mỗi hàm có thể đọc/sửa request, kết thúc response, hoặc gọi `next()` để chuyển quyền điều khiển đi tiếp. Phân tích request, ghi log, xác thực và các handler của bạn đều là middleware. Thứ tự quan trọng: `express.json()` phải chạy trước handler đọc `req.body`.",
      },
      {
        heading: "Router và sự tách bạch",
        body: "Gom các endpoint vào các instance `express.Router()` giúp một API đang lớn dần gọn gàng (một router cho mỗi tài nguyên). Bạn sẽ mount router dưới một base path (ví dụ `/api/conversations`).",
      },
      {
        heading: "Những lỗi Express thường gặp",
        body: "Quên `express.json()` (nên `req.body` là undefined), không return sau `res.send` (lỗi gửi response hai lần), và nuốt mất lỗi async — trong Express 4, một handler async ném lỗi phải chuyển lỗi cho `next()` nếu không request sẽ treo.",
      },
    ],
    examples: [
      {
        title: "Một server Express tối giản có kiểu",
        explanation: "express.json() phân tích body; handler trả về JSON với status code tường minh.",
      },
    ],
    resources: [
      { section: "Đọc các phần API Application, Request, Response." },
      { section: "Đọc hướng dẫn routing đầy đủ." },
      { section: "Đọc 'Using middleware'." },
    ],
    exercises: [
      {
        title: "API ghi chú trong bộ nhớ",
        problem:
          "Hiện thực bề mặt REST ghi chú bạn đã thiết kế ở Ngày 3 trên một mảng trong bộ nhớ.",
        requirements: [
          "Các route CRUD cho /notes",
          "Bật express.json()",
          "Đúng status code (201, 200, 404, 204)",
          "Dùng một Router",
        ],
        expectedOutput: "Bạn có thể tạo, đọc, cập nhật, xóa ghi chú qua curl/HTTP client với đúng mã.",
        completionCriteria: ["Tất cả route CRUD hoạt động", "404 khi id không tồn tại", "Đã dùng Router"],
        hints: ["Lưu ghi chú trong Map hoặc mảng", "Trả 404 khi find() không thấy"],
      },
      {
        title: "Viết middleware ghi log",
        problem: "Viết middleware ghi log method, path, status và thời lượng cho mọi request.",
        requirements: ["Middleware tùy chỉnh với (req,res,next)", "Đo thời lượng", "Ghi log sau khi response hoàn tất"],
        expectedOutput: "Mỗi request in ra ví dụ `POST /notes 201 4ms`.",
        completionCriteria: ["Log gồm status và thời lượng", "Được đăng ký trước các route"],
        hints: ["res.on('finish', ...) kích hoạt sau khi response được gửi", "Date.now() trước next() và trong finish"],
      },
    ],
    questions: [
      {
        prompt:
          "Gọi next() trong middleware làm gì, và điều gì xảy ra nếu bạn không bao giờ gọi nó hoặc gửi response?",
        answer:
          "next() chuyển quyền điều khiển sang middleware/handler kế tiếp. Nếu bạn không gọi next() cũng không kết thúc response, request sẽ treo mãi mãi (không có response nào được gửi).",
      },
      {
        prompt: "Vì sao express.json() phải được đăng ký trước các route handler?",
        answer:
          "Middleware chạy theo thứ tự đăng ký. express.json() phân tích body thành req.body; nếu nó chạy sau handler, req.body sẽ là undefined khi handler đọc.",
      },
      {
        prompt:
          "Route handler async của bạn ném lỗi, và request treo thay vì trả 500. Vì sao (trong Express 4)?",
        answer:
          "Express 4 không tự bắt Promise bị rejected từ handler async; lỗi không bao giờ tới được error middleware. Bạn phải try/catch và gọi next(err), hoặc bọc handler lại.",
      },
    ],
    deliverable: {
      title: "REST API ghi chú trong bộ nhớ",
      description:
        "Một API Express đang chạy, cung cấp CRUD cho ghi chú với đúng status code, một router và một middleware ghi log.",
    },
    completion: [
      "Server phản hồi trên tất cả route CRUD với đúng mã.",
      "Middleware ghi log in ra method/path/status/thời lượng.",
      "Route được tổ chức bằng một Router.",
    ],
  },

  5: {
    topic: "Kiểm tra request với Zod & Xử lý lỗi chắc chắn",
    summary:
      "Kiểm tra mọi đầu vào không tin cậy ngay tại runtime và biến lỗi thành các response HTTP sạch, có kiểu.",
    prerequisites: ["Express ngày 4"],
    objectives: [
      "Định nghĩa schema Zod và suy ra kiểu TypeScript từ chúng (một nguồn chân lý duy nhất).",
      "Kiểm tra body/params/query của request và trả về 400 kèm chi tiết lỗi hữu ích.",
      "Xây một middleware xử lý lỗi tập trung cho Express.",
      "Giải thích vì sao kiểu lúc biên dịch là chưa đủ cho các ranh giới runtime.",
    ],
    theory: [
      {
        heading: "Parse, đừng tin",
        body: "Mọi dữ liệu vào hệ thống từ bên ngoài (body HTTP, query, sau này: tham số tool của LLM) đều không đáng tin. Kiểu TypeScript bị xóa lúc runtime nên không thể dùng để kiểm tra. Zod phân tích đầu vào thô theo một schema và hoặc trả về dữ liệu có kiểu, hoặc trả về một lỗi có cấu trúc. `z.infer` cho bạn kiểu TypeScript miễn phí, giữ cho kiểu và việc kiểm tra luôn đồng bộ.",
      },
      {
        heading: "Xử lý lỗi tập trung",
        body: "Một error middleware của Express `(err, req, res, next)` là nơi duy nhất biến các lỗi được ném ra thành response HTTP. Handler ném lỗi có kiểu (hoặc chuyển cho next); error middleware ánh xạ chúng sang status code. Cách này giữ handler sạch sẽ và response nhất quán.",
      },
      {
        heading: "Các anti-pattern khi kiểm tra",
        body: "Rải rác các kiểm tra thủ công `if (!body.x)` (dễ bỏ sót một field), lộ lỗi/stack trace thô ra client (rò rỉ thông tin), và trả về 500 cho cái thực chất là lỗi validation 400.",
      },
    ],
    examples: [
      {
        title: "Schema Zod + kiểu suy ra + kiểm tra",
        explanation: "Một schema cho cả kiểm tra runtime lẫn kiểu lúc biên dịch — không bị lệch nhau.",
      },
    ],
    resources: [
      { section: "Đọc Basic usage, Objects và Error handling." },
      { section: "Đọc hướng dẫn xử lý lỗi của Express." },
    ],
    exercises: [
      {
        title: "Thêm kiểm tra vào API ghi chú",
        problem:
          "Thêm kiểm tra Zod vào API ghi chú hôm qua để đầu vào không hợp lệ trả về 400 kèm chi tiết theo từng field.",
        requirements: [
          "Schema Zod cho tạo/cập nhật",
          "safeParse trong handler",
          "400 kèm lỗi đã flatten",
          "Suy ra kiểu từ schema",
        ],
        expectedOutput: "Payload không hợp lệ trả 400 kèm field nào sai; payload hợp lệ thì thành công.",
        completionCriteria: ["Đầu vào không hợp lệ → 400 kèm chi tiết", "Kiểu được suy ra từ schema"],
        hints: ["Dùng safeParse để tránh ném lỗi", "error.flatten() cho lỗi theo field"],
      },
      {
        title: "Error middleware tập trung",
        problem:
          "Thêm một bộ xử lý lỗi tập trung và một lớp HttpError tùy chỉnh; cho một route ném HttpError 404.",
        requirements: [
          "HttpError có status + message",
          "Error middleware ánh xạ nó sang response",
          "Không lộ stack trace ra client",
        ],
        expectedOutput: "HttpError(404) được ném ra tạo một response JSON 404 sạch; lỗi lạ tạo ra 500 chung chung.",
        completionCriteria: ["Lỗi đã biết được ánh xạ đúng status", "Response 500 giấu nội bộ"],
        hints: ["Error middleware có 4 tham số", "Log đầy đủ lỗi phía server, gửi một thông báo an toàn"],
      },
    ],
    questions: [
      {
        prompt: "Vì sao một interface TypeScript không đủ để kiểm tra body của HTTP request?",
        answer:
          "Kiểu bị xóa lúc runtime; interface không cung cấp kiểm tra runtime nào. Body chỉ là JSON không kiểu cho tới khi một bộ kiểm tra runtime (Zod) xác nhận hình dạng của nó, nên bạn cần cả hai.",
      },
      {
        prompt: "Khác biệt giữa parse và safeParse của Zod là gì?",
        answer:
          "parse ném ra ZodError khi đầu vào không hợp lệ; safeParse trả về một kết quả phân biệt `{ success, data | error }` để bạn xử lý lỗi validation mà không cần try/catch.",
      },
      {
        prompt:
          "Một lỗi validation hiện đang trả về 500 kèm stack trace. Nêu hai vấn đề và cách sửa.",
        answer:
          "Đó là sai status (phải là 400 — lỗi của client) và nó lộ nội bộ (rủi ro bảo mật). Sửa: phát hiện lỗi validation và trả 400 kèm chi tiết field, và để error middleware gửi một thông báo chung chung trong khi log chi tiết phía server.",
      },
    ],
    deliverable: {
      title: "API ghi chú có kiểm tra và xử lý lỗi tập trung",
      description:
        "API ghi chú giờ kiểm tra mọi đầu vào bằng Zod (kiểu được suy ra) và định tuyến mọi lỗi qua một middleware tập trung, nơi ánh xạ lỗi đã biết sang status code và giấu đi nội bộ.",
    },
    completion: [
      "Đầu vào không hợp lệ trả về 400 kèm chi tiết theo field.",
      "Một error middleware tập trung xử lý mọi lỗi được ném ra.",
      "Không có stack trace nào bị trả về client.",
    ],
  },

  6: {
    topic: "Mô hình hóa dữ liệu quan hệ & Nền tảng SQL",
    summary:
      "Mô hình hóa dữ liệu thành các bảng có quan hệ và truy vấn bằng SQL — nền móng bên dưới mọi ORM bạn sẽ dùng.",
    prerequisites: ["Cấu trúc dữ liệu cơ bản"],
    objectives: [
      "Mô hình hóa thực thể, thuộc tính và quan hệ (1-1, 1-nhiều, nhiều-nhiều) cho một app chat.",
      "Viết tay SELECT/INSERT/UPDATE/DELETE và JOIN trong SQLite.",
      "Giải thích khóa chính, khóa ngoại và chuẩn hóa (tránh trùng lặp dữ liệu).",
      "Lập luận về index và vì sao chúng tăng tốc tra cứu.",
    ],
    theory: [
      {
        heading: "Bảng, khóa, quan hệ",
        body: "Mô hình quan hệ lưu thực thể thành các dòng trong bảng. Khóa chính định danh duy nhất một dòng; khóa ngoại tham chiếu khóa chính của bảng khác, mã hóa một quan hệ. Một-nhiều (một cuộc hội thoại có nhiều tin nhắn) là phổ biến nhất; nhiều-nhiều cần một bảng nối. Chuẩn hóa nghĩa là lưu mỗi sự kiện một lần để tránh bất thường khi cập nhật.",
      },
      {
        heading: "Index hoạt động thế nào",
        body: "Index là một cấu trúc đã sắp xếp (thường là B-tree) trên một hoặc nhiều cột. Nó biến một lần quét toàn bảng O(n) thành tra cứu O(log n). Bạn index các cột mình lọc hoặc join (khóa ngoại, trường tra cứu). Index tốn thời gian ghi và dung lượng, nên bạn không index mọi thứ.",
      },
      {
        heading: "Chuẩn hóa so với phi chuẩn hóa",
        body: "Schema chuẩn hóa tránh trùng lặp và giữ dữ liệu nhất quán nhưng cần JOIN để đọc. Phi chuẩn hóa (nhân bản một ít dữ liệu) có thể tăng tốc đọc nhưng đánh đổi bằng ghi khó hơn. Hãy bắt đầu chuẩn hóa; chỉ phi chuẩn hóa khi có bằng chứng.",
      },
    ],
    examples: [
      {
        title: "Schema + JOIN trong SQL",
        explanation: "Một quan hệ một-nhiều qua khóa ngoại, với index trên khóa ngoại để tăng tốc JOIN.",
      },
    ],
    resources: [
      { section: "Đọc 'Query Language Understood by SQLite' (SELECT, JOIN, CREATE TABLE)." },
      { section: "Lướt chương hướng dẫn SQL về JOIN và khóa (khái niệm áp dụng được cho SQLite)." },
    ],
    exercises: [
      {
        title: "Mô hình hóa một app chat",
        problem: "Trên giấy, mô hình hóa người dùng, cuộc hội thoại và tin nhắn với quan hệ và khóa đúng đắn.",
        requirements: ["Xác định thực thể + thuộc tính", "Định nghĩa khóa chính và khóa ngoại", "Nêu lực lượng (cardinality) của mỗi quan hệ"],
        expectedOutput: "Một phác thảo ER: user 1-* conversation 1-* message, có gắn nhãn khóa.",
        completionCriteria: ["Quan hệ đúng", "Khóa ngoại trỏ tới khóa chính"],
        hints: ["Một tin nhắn thuộc về một cuộc hội thoại", "Một cuộc hội thoại thuộc về một người dùng"],
      },
      {
        title: "Viết tay truy vấn SQL",
        problem:
          "Dùng CLI sqlite3, tạo các bảng và viết 6 truy vấn (insert, join, lọc, tổng hợp, update, delete).",
        requirements: [
          "Tạo bảng có khóa ngoại",
          "Chèn dòng mẫu",
          "Một truy vấn JOIN",
          "Một tổng hợp COUNT",
          "Một UPDATE và một DELETE",
        ],
        expectedOutput: "Cả 6 truy vấn chạy và trả về kết quả mong đợi trong shell sqlite3.",
        completionCriteria: ["JOIN trả về các dòng liên quan", "Tổng hợp trả về một số đếm"],
        hints: ["sqlite3 test.db để mở shell", "Bật khóa ngoại bằng PRAGMA foreign_keys=ON"],
      },
    ],
    questions: [
      {
        prompt: "Chuẩn hóa giải quyết vấn đề gì, và cho ví dụ về một bất thường cập nhật mà nó ngăn chặn.",
        answer:
          "Nó lưu mỗi sự kiện một lần để tránh mâu thuẫn do trùng lặp. Ví dụ: nếu email của người dùng bị nhân bản trên nhiều dòng tin nhắn, đổi nó đòi hỏi cập nhật mọi dòng; sót một dòng là dữ liệu tự mâu thuẫn. Schema chuẩn hóa lưu email một lần trong bảng user.",
      },
      {
        prompt: "Vì sao thêm index trên khóa ngoại tăng tốc JOIN, và cái giá là gì?",
        answer:
          "Index cho phép database tìm các dòng khớp qua tra cứu B-tree (O(log n)) thay vì quét cả bảng (O(n)). Cái giá là thêm dung lượng và ghi chậm hơn, vì index phải được cập nhật khi insert/update/delete.",
      },
      {
        prompt:
          "Bạn cần cho một tin nhắn thuộc nhiều tag và một tag áp dụng cho nhiều tin nhắn. Mô hình hóa thế nào?",
        answer:
          "Một quan hệ nhiều-nhiều qua một bảng nối (ví dụ message_tag với message_id và tag_id là khóa ngoại), vì không bên nào có thể giữ một khóa ngoại đơn tới bên kia.",
      },
    ],
    deliverable: {
      title: "Mô hình quan hệ app chat + script SQL",
      description:
        "Một phác thảo ER và một script .sql đã commit tạo các bảng users/conversations/messages với khóa và một index, kèm các truy vấn ví dụ.",
    },
    completion: [
      "Mô hình ER thể hiện đúng lực lượng quan hệ.",
      "Script SQL tạo bảng có khóa ngoại và chạy được.",
      "Ít nhất một truy vấn JOIN và một truy vấn tổng hợp hoạt động.",
    ],
  },

  7: {
    topic: "Prisma ORM: Schema, Client & CRUD",
    summary: "Thay SQL viết tay bằng một tầng dữ liệu Prisma an toàn kiểu trên SQLite.",
    prerequisites: ["SQL ngày 6", "TypeScript ngày 1"],
    objectives: [
      "Định nghĩa một schema Prisma với các model ánh xạ tới bảng.",
      "Sinh client và đẩy schema lên SQLite.",
      "Thực hiện CRUD an toàn kiểu với Prisma Client.",
      "Giải thích cách Prisma ánh xạ model sang SQL và nơi SQL thô vẫn hữu ích.",
    ],
    theory: [
      {
        heading: "Một ORM mang lại gì cho bạn",
        body: "Prisma biến schema của bạn thành một client an toàn kiểu: `prisma.message.create(...)` được kiểm tra theo các model của bạn, nên field gõ sai sẽ lỗi lúc biên dịch. Nó sinh SQL cho bạn và quản lý migration. Bạn vẫn tư duy theo bảng và quan hệ — Prisma là một giao diện có kiểu, an toàn hơn, chứ không thay thế việc hiểu SQL.",
      },
      {
        heading: "Schema → client → database",
        body: "`prisma generate` đọc schema.prisma và sinh ra một client có kiểu. `prisma db push` đồng bộ schema với database (tuyệt vời để tạo prototype); `prisma migrate` tạo các file migration có phiên bản (cho production). Mỗi model thành một bảng; mỗi field thành một cột; quan hệ thành khóa ngoại.",
      },
      {
        heading: "Những cạm bẫy của Prisma",
        body: "Quên chạy lại `generate` sau khi sửa schema (kiểu cũ), dùng `db push` trong production (không có lịch sử migration), và bài toán N+1 — lặp và truy vấn từng phần tử thay vì dùng `include` hoặc một truy vấn duy nhất.",
      },
    ],
    examples: [
      {
        title: "Model + CRUD an toàn kiểu",
        explanation: "Mọi field đều được kiểm tra kiểu; một lỗi gõ như `contnet` sẽ không biên dịch được.",
      },
    ],
    resources: [
      { section: "Đọc quickstart 'Get started' cho SQLite." },
      { section: "Đọc tài liệu tham khảo schema (model, field, attribute)." },
      { section: "Đọc CRUD và các API findMany/create/update/delete." },
    ],
    exercises: [
      {
        title: "Chuyển schema chat sang Prisma",
        problem: "Định nghĩa các model Prisma cho schema chat từ Ngày 6 và đẩy nó lên SQLite.",
        requirements: [
          "Các model User, Conversation, Message",
          "Một quan hệ một-nhiều",
          "db push để tạo dev.db",
          "generate client",
        ],
        expectedOutput: "dev.db tồn tại với ba bảng; client được sinh ra biên dịch được.",
        completionCriteria: ["Schema đẩy lên không lỗi", "Kiểu của client phản ánh đúng các model"],
        hints: ["Dùng @relation cho khóa ngoại", "npx prisma db push tạo database"],
      },
      {
        title: "Một script CRUD có kiểu",
        problem:
          "Viết một script tạo một user, một conversation và các message, rồi đọc lại bằng include quan hệ.",
        requirements: [
          "Tạo bản ghi lồng nhau hoặc tuần tự",
          "findMany với include cho message",
          "Update và delete ít nhất một bản ghi",
        ],
        expectedOutput: "Script in ra một conversation cùng các message của nó, lấy trong một truy vấn.",
        completionCriteria: ["Quan hệ được nạp qua include (không N+1)", "Đã minh họa đủ CRUD"],
        hints: ["include: { messages: true }", "Nối qua các field quan hệ khi tạo"],
      },
    ],
    questions: [
      {
        prompt: "Tính an toàn kiểu của Prisma bắt được gì mà chuỗi SQL thô không bắt được?",
        answer:
          "Field/bảng gõ sai, kiểu sai cho một cột, và hình dạng truy vấn không hợp lệ — tất cả bắt được lúc biên dịch. Chuỗi SQL thô mờ đục với compiler và chỉ lỗi lúc runtime.",
      },
      {
        prompt: "Khi nào bạn dùng `prisma migrate` thay vì `prisma db push`?",
        answer:
          "Với mọi thứ ngoài việc tạo prototype/trong production: migrate tạo các file migration có phiên bản, review được, để thay đổi schema tái lập được và kiểm toán được qua các môi trường. db push chỉ đồng bộ trạng thái mà không có lịch sử.",
      },
      {
        prompt:
          "Code của bạn lặp qua 100 conversation và chạy một truy vấn cho mỗi conversation để lấy message, và nó chậm. Vấn đề và cách sửa?",
        answer:
          "Bài toán N+1 — 1 truy vấn cho conversation + 100 cho message. Sửa: lấy trong một truy vấn bằng `include: { messages: true }` (hoặc một where-in phù hợp), để dữ liệu liên quan nạp cùng nhau.",
      },
    ],
    deliverable: {
      title: "Tầng dữ liệu chat bằng Prisma",
      description:
        "Một schema Prisma cho users/conversations/messages đã đẩy lên SQLite, một client đã sinh, và một script CRUD dùng include quan hệ.",
    },
    completion: [
      "Schema đẩy lên và client được sinh ra.",
      "Script CRUD chạy và nạp quan hệ không bị N+1.",
      "Bạn giải thích được db push so với migrate.",
    ],
  },
};
