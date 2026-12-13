/** Legal documents as data, so one component renders both and the text stays in one place. */
export interface LegalSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  items?: string[];
  /** Paragraphs shown after the list. */
  after?: string[];
}

export interface LegalDoc {
  title: string;
  description: string;
  intro: string[];
  sections: LegalSection[];
}

export const legalCommon = {
  updated: (date: string) => `Có hiệu lực từ ${date}`,
  toc: 'Nội dung',
  backHome: 'Về trang chủ',
  otherTerms: 'Điều khoản sử dụng',
  otherPrivacy: 'Chính sách quyền riêng tư',
  contactLabel: 'Liên hệ',
  contactMissing: 'địa chỉ email liên hệ đang được cập nhật',
  draftNote:
    'Văn bản này mô tả cách BoostJuku thực sự hoạt động và được soạn bằng ngôn ngữ dễ hiểu. Đây không phải tư vấn pháp lý.',
} as const;

export const termsDoc: LegalDoc = {
  title: 'Điều khoản sử dụng',
  description:
    'Điều khoản sử dụng BoostJuku: dịch vụ học tiếng Nhật miễn phí, tài khoản, nội dung, giới hạn trách nhiệm và cách liên hệ.',
  intro: [
    'BoostJuku là website học tiếng Nhật miễn phí từ số 0 đến N5 dành cho người Việt tự học. Khi dùng BoostJuku, bạn đồng ý với các điều khoản dưới đây. Nếu không đồng ý, vui lòng ngừng sử dụng.',
  ],
  sections: [
    {
      id: 'dich-vu',
      heading: '1. Dịch vụ',
      paragraphs: [
        'BoostJuku cung cấp bài học, bài luyện tập và ôn tập ngắt quãng, miễn phí và không có quảng cáo. Bạn có thể học với tư cách khách mà không cần tài khoản.',
        'Dịch vụ được cung cấp theo hiện trạng và đang được phát triển: nội dung được bổ sung dần, tính năng có thể thay đổi, tạm ngừng hoặc ngừng hẳn mà không báo trước.',
      ],
    },
    {
      id: 'do-tuoi',
      heading: '2. Độ tuổi',
      paragraphs: [
        'BoostJuku dành cho người từ 16 tuổi trở lên. Nếu bạn dưới 16 tuổi, hãy dùng cùng cha mẹ hoặc người giám hộ và để họ đồng ý thay bạn trước khi tạo tài khoản.',
      ],
    },
    {
      id: 'tai-khoan',
      heading: '3. Tài khoản',
      items: [
        'Học với tư cách khách thì tiến độ gắn với thiết bị và có thể mất nếu bạn xóa dữ liệu trình duyệt.',
        'Tạo tài khoản (email và mật khẩu, hoặc Google) để giữ tiến độ và học trên nhiều thiết bị.',
        'Bạn chịu trách nhiệm giữ kín mật khẩu và mọi hoạt động trong tài khoản của mình. Hãy báo cho chúng tôi nếu nghi ngờ bị truy cập trái phép.',
        'Hãy cung cấp thông tin chính xác. Mỗi người chỉ nên dùng tài khoản của mình.',
      ],
      after: [
        'Bạn có thể xóa tài khoản bất cứ lúc nào trong mục Tài khoản của ứng dụng. Việc xóa là vĩnh viễn.',
      ],
    },
    {
      id: 'su-dung',
      heading: '4. Cách sử dụng hợp lệ',
      paragraphs: ['Khi dùng BoostJuku, bạn đồng ý không:'],
      items: [
        'tấn công, dò quét, làm quá tải hoặc cố vượt qua các biện pháp bảo mật của dịch vụ;',
        'tự động hóa việc truy cập ở mức gây ảnh hưởng đến người dùng khác (ví dụ thu thập hàng loạt);',
        'dùng dịch vụ vào mục đích trái pháp luật hoặc xâm phạm quyền của người khác;',
        'giả mạo người khác hoặc làm sai lệch dữ liệu của người khác.',
      ],
    },
    {
      id: 'noi-dung',
      heading: '5. Nội dung học và quyền sở hữu',
      paragraphs: [
        'Bài học, câu hỏi, thiết kế, mã nguồn và nhãn hiệu BoostJuku thuộc về đội ngũ BoostJuku hoặc các bên cấp phép. Bạn được dùng cho việc học cá nhân, phi thương mại. Bạn không được sao chép, bán lại hoặc đăng tải lại nội dung để kinh doanh khi chưa có sự đồng ý bằng văn bản.',
        'Tiến độ và dữ liệu học của bạn là của bạn. Bạn cho phép chúng tôi lưu và xử lý chúng chỉ để vận hành dịch vụ cho bạn, theo Chính sách quyền riêng tư.',
      ],
    },
    {
      id: 'do-chinh-xac',
      heading: '6. Độ chính xác của nội dung',
      paragraphs: [
        'Nội dung tiếng Nhật trên BoostJuku do chúng tôi biên soạn và chưa được người bản ngữ hoặc giáo viên tiếng Nhật thẩm định đầy đủ. Có thể còn sai sót về cách đọc, từ vựng hoặc cách dùng. Phần giọng đọc hiện chưa là bản thu âm của người thật.',
        'BoostJuku là công cụ hỗ trợ tự học, không phải khóa học chính thức và không đảm bảo bạn đạt kết quả cụ thể trong kỳ thi nào. BoostJuku không liên kết với, và không được bảo trợ bởi, ban tổ chức kỳ thi JLPT hay bất kỳ tổ chức giáo dục nào. Nếu bạn nhận thấy lỗi, hãy báo cho chúng tôi.',
      ],
    },
    {
      id: 'mien-tru',
      heading: '7. Miễn trừ và giới hạn trách nhiệm',
      paragraphs: [
        'Vì dịch vụ miễn phí và cung cấp theo hiện trạng, chúng tôi không đảm bảo dịch vụ luôn hoạt động liên tục, không lỗi hoặc dữ liệu không bao giờ bị mất. Hãy dùng tính năng sao lưu nếu bạn muốn giữ bản dự phòng.',
        'Trong phạm vi pháp luật cho phép, chúng tôi không chịu trách nhiệm cho các thiệt hại gián tiếp hoặc hệ quả phát sinh từ việc dùng hoặc không dùng được dịch vụ. Điều này không loại trừ những trách nhiệm mà pháp luật không cho phép loại trừ.',
      ],
    },
    {
      id: 'cham-dut',
      heading: '8. Tạm ngừng và chấm dứt',
      paragraphs: [
        'Bạn có thể ngừng dùng BoostJuku và xóa tài khoản bất cứ lúc nào. Chúng tôi có thể tạm khóa hoặc xóa tài khoản vi phạm điều khoản này hoặc gây rủi ro cho dịch vụ và người dùng khác.',
      ],
    },
    {
      id: 'thay-doi',
      heading: '9. Thay đổi điều khoản',
      paragraphs: [
        'Chúng tôi có thể cập nhật điều khoản này. Ngày có hiệu lực ghi ở đầu trang. Với thay đổi quan trọng, chúng tôi sẽ thông báo trên trang chủ hoặc trong ứng dụng. Việc tiếp tục dùng dịch vụ sau khi thay đổi có hiệu lực nghĩa là bạn chấp nhận bản mới.',
      ],
    },
    {
      id: 'luat',
      heading: '10. Luật áp dụng',
      paragraphs: [
        'Điều khoản này chịu sự điều chỉnh của pháp luật Việt Nam. Tranh chấp, nếu có, được ưu tiên giải quyết bằng thương lượng; nếu không được, sẽ do tòa án có thẩm quyền tại Việt Nam giải quyết.',
      ],
    },
  ],
};

export const privacyDoc: LegalDoc = {
  title: 'Chính sách quyền riêng tư',
  description:
    'BoostJuku thu thập dữ liệu gì, dùng để làm gì, lưu ở đâu, bao lâu và bạn kiểm soát dữ liệu của mình như thế nào.',
  intro: [
    'BoostJuku chỉ thu thập dữ liệu cần thiết để bạn học và giữ được tiến độ. Chúng tôi không bán dữ liệu, không hiển thị quảng cáo và không dùng công cụ phân tích hay theo dõi hành vi của bên thứ ba.',
  ],
  sections: [
    {
      id: 'du-lieu',
      heading: '1. Dữ liệu chúng tôi xử lý',
      paragraphs: ['Tùy cách bạn dùng, chúng tôi xử lý các nhóm dữ liệu sau:'],
      items: [
        'Tài khoản: email, tên hiển thị (nếu bạn nhập) và mã người dùng. Khi đăng nhập bằng Google, chúng tôi nhận email và tên từ Google. Mật khẩu do Firebase Authentication quản lý; chúng tôi không đọc được mật khẩu của bạn.',
        'Học với tư cách khách: một mã khách ẩn danh được tạo để lưu tiến độ, không cần email.',
        'Dữ liệu học: lựa chọn lúc làm quen (trình độ, mục tiêu mỗi ngày, hiển thị romaji và furigana), kết quả từng bài, trạng thái ôn tập từng chữ hoặc từ, hoạt động theo ngày (số bài, số phút, điểm), các phiên học và tiến độ phần tình huống đời sống.',
        'Cài đặt nhắc học và các cờ nhỏ lưu ngay trên thiết bị, ví dụ đã làm quen xong, hoặc số lần đăng nhập sai gần đây.',
        'Dữ liệu kỹ thuật: khi bạn truy cập, máy chủ lưu trữ và các dịch vụ Google có thể ghi lại địa chỉ IP, loại trình duyệt và thời điểm truy cập trong nhật ký vận hành.',
      ],
    },
    {
      id: 'muc-dich',
      heading: '2. Mục đích sử dụng',
      items: [
        'Cung cấp dịch vụ: lưu tiến độ, lập lịch ôn tập, đồng bộ giữa các thiết bị.',
        'Đăng nhập và bảo vệ tài khoản: xác minh email, đặt lại mật khẩu, hạn chế thử mật khẩu sai nhiều lần.',
        'Gửi email giao dịch liên quan đến tài khoản (xác minh email, đặt lại mật khẩu). Chúng tôi không gửi email quảng cáo.',
        'Duy trì và sửa lỗi dịch vụ, ngăn chặn lạm dụng.',
      ],
      after: [
        'Cơ sở xử lý là sự đồng ý của bạn khi dùng dịch vụ hoặc tạo tài khoản, và nhu cầu cần thiết để cung cấp dịch vụ bạn yêu cầu.',
      ],
    },
    {
      id: 'ben-thu-ba',
      heading: '3. Bên xử lý dữ liệu và nơi lưu trữ',
      paragraphs: [
        'BoostJuku chạy trên hạ tầng Firebase và Google Cloud của Google: Firebase Hosting (phân phối website), Firebase Authentication (đăng nhập), Cloud Firestore (lưu dữ liệu học) và Firebase Remote Config (cấu hình dịch vụ). Dữ liệu học được lưu tại khu vực máy chủ Singapore (asia-southeast1); các dịch vụ khác của Google có thể xử lý dữ liệu ở nước khác theo chính sách của Google.',
        'Nếu bạn chọn đăng nhập bằng Google, Google xử lý việc đăng nhập đó theo chính sách quyền riêng tư của Google. Chúng tôi không chia sẻ dữ liệu của bạn với bên nào khác ngoài các nhà cung cấp hạ tầng nói trên, trừ khi pháp luật yêu cầu.',
      ],
    },
    {
      id: 'cookie',
      heading: '4. Cookie và lưu trữ trên thiết bị',
      paragraphs: [
        'BoostJuku không dùng cookie quảng cáo hay cookie theo dõi. Để hoạt động, trình duyệt của bạn lưu một phần dữ liệu ngay trên thiết bị (bộ nhớ cục bộ và IndexedDB): phiên đăng nhập, bản sao dữ liệu học để dùng khi offline và các cờ cài đặt nhỏ. Bạn có thể xóa chúng trong cài đặt trình duyệt, nhưng khi đó phiên khách và tiến độ chưa đồng bộ sẽ mất.',
        'Nhắc học trên trình duyệt chỉ chạy nếu bạn cho phép thông báo, và được tạo ngay trên thiết bị của bạn; chúng tôi không gửi thông báo đẩy từ máy chủ.',
      ],
    },
    {
      id: 'thoi-gian',
      heading: '5. Thời gian lưu giữ',
      items: [
        'Dữ liệu tài khoản và dữ liệu học được giữ cho đến khi bạn xóa tài khoản.',
        'Khi bạn xóa tài khoản, dữ liệu tài khoản và dữ liệu học được xóa khỏi hệ thống đang chạy. Bản sao lưu hạ tầng và nhật ký vận hành có thể còn tồn tại thêm một thời gian ngắn trước khi bị xóa theo chu kỳ của nhà cung cấp.',
        'Dữ liệu của phiên khách không đăng ký có thể bị xóa nếu không hoạt động trong thời gian dài.',
      ],
    },
    {
      id: 'quyen',
      heading: '6. Quyền của bạn',
      paragraphs: [
        'Theo quy định về bảo vệ dữ liệu cá nhân của Việt Nam, bạn có quyền được biết, đồng ý hoặc rút lại sự đồng ý, truy cập, chỉnh sửa, xóa, hạn chế xử lý và phản đối việc xử lý dữ liệu của mình. Trong ứng dụng, bạn có thể:',
      ],
      items: [
        'xem và sửa tên hiển thị trong mục Tài khoản;',
        'tải về hoặc khôi phục bản sao lưu dữ liệu học trong mục Sao lưu;',
        'xóa vĩnh viễn tài khoản và dữ liệu trong mục Tài khoản, Xóa tài khoản.',
      ],
      after: [
        'Với yêu cầu khác (ví dụ muốn biết cụ thể chúng tôi đang lưu gì), hãy liên hệ theo mục cuối trang. Chúng tôi sẽ phản hồi trong thời gian hợp lý.',
      ],
    },
    {
      id: 'bao-mat',
      heading: '7. Bảo mật',
      paragraphs: [
        'Dữ liệu được truyền qua kết nối mã hóa (HTTPS). Quy tắc bảo mật của cơ sở dữ liệu chỉ cho phép mỗi người đọc và ghi dữ liệu của chính mình. Không hệ thống nào an toàn tuyệt đối, nên hãy dùng mật khẩu riêng, đủ mạnh và không chia sẻ cho người khác. Nếu xảy ra sự cố ảnh hưởng đến dữ liệu của bạn, chúng tôi sẽ thông báo theo quy định pháp luật.',
      ],
    },
    {
      id: 'tre-em',
      heading: '8. Trẻ em',
      paragraphs: [
        'BoostJuku dành cho người từ 16 tuổi trở lên. Nếu bạn là cha mẹ hoặc người giám hộ và cho rằng con bạn dưới 16 tuổi đã tạo tài khoản mà chưa có sự đồng ý của bạn, hãy liên hệ để chúng tôi xóa tài khoản đó.',
      ],
    },
    {
      id: 'thay-doi',
      heading: '9. Thay đổi chính sách',
      paragraphs: [
        'Chúng tôi sẽ cập nhật chính sách này khi cách xử lý dữ liệu thay đổi (ví dụ thêm một nhà cung cấp mới). Ngày có hiệu lực ghi ở đầu trang. Với thay đổi quan trọng, chúng tôi sẽ thông báo trên trang chủ hoặc trong ứng dụng.',
      ],
    },
  ],
};
