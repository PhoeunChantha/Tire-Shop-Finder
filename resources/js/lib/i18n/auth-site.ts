// Auth pages + shared public-site chrome (header, pagination, review form, menus).
const dict = {
    en: {
        // Shared auth vocabulary
        au_password: 'Password',
        au_confirm_password: 'Confirm password',
        au_log_in: 'Log in',
        au_log_in_lower: 'log in',
        au_log_out: 'Log out',
        au_full_name: 'Full name',

        // Confirm password
        au_confirm_title: 'Confirm your password',
        au_confirm_desc: 'This is a secure area of the application. Please confirm your password before continuing.',

        // Forgot password
        au_forgot_password: 'Forgot password',
        au_forgot_password_q: 'Forgot password?',
        au_forgot_desc: 'Enter your email to receive a password reset link',
        au_send_reset_link: 'Email password reset link',
        au_or_return_to: 'Or, return to',

        // Login
        au_welcome_back: 'Welcome back',
        au_login_desc: 'Sign in to your account to continue',
        au_login_title: 'Log in to your account',
        au_login_card_desc: 'Enter your email and password below to log in',
        au_remember_me: 'Remember me',
        au_no_account: "Don't have an account?",
        au_sign_up: 'Sign up',

        // Register
        au_join_title: 'Join us today',
        au_join_desc: 'Create your account to get started',
        au_create_account_title: 'Create an account',
        au_register_card_desc: 'Enter your details below to create your account',
        au_create_account: 'Create account',
        au_have_account: 'Already have an account?',

        // Reset password
        au_reset_password: 'Reset password',
        au_reset_desc: 'Please enter your new password below',

        // Verify email
        au_verify_email: 'Verify email',
        au_verify_desc: 'Please verify your email address by clicking on the link we just emailed to you.',
        au_email_verification: 'Email verification',
        au_verification_sent: 'A new verification link has been sent to the email address you provided during registration.',
        au_resend_verification: 'Resend verification email',

        // Social login
        au_or_continue_with: 'Or continue with',

        // Login required modal
        au_login_required: 'Login Required',
        au_login_required_body: 'You need to be logged in to {{action}}. Please login to continue.',
        au_action_continue: 'continue',

        // Review form
        au_review_title: 'Write a Review for {{name}}',
        au_rating_required: 'Please select a rating before submitting your review.',
        au_review_error_detail: 'Error submitting review: {{errors}}',
        au_review_error: 'Error submitting review. Please try again.',
        au_stars_of_five_one: '{{count}} of 5 star',
        au_stars_of_five_other: '{{count}} of 5 stars',
        au_rating_poor: 'Poor',
        au_rating_fair: 'Fair',
        au_rating_good: 'Good',
        au_rating_very_good: 'Very Good',
        au_rating_excellent: 'Excellent',
        au_your_review_optional: 'Your Review (Optional)',
        au_review_placeholder: 'Tell others about your experience with this tire shop...',
        au_submitting: 'Submitting...',

        // Site chrome
        au_skip_to_content: 'Skip to content',
        au_nav_main: 'Main',
        au_nav_mobile: 'Mobile',
        au_breadcrumb: 'Breadcrumb',
        au_pagination: 'Pagination',
        au_previous: 'Previous',
        au_next: 'Next',

        // Banner carousel
        au_click_learn_more: 'Click to learn more',
        au_learn_more: 'Learn More',
        au_go_to_slide: 'Go to slide {{n}}',

        // Error boundary
        au_something_wrong: 'Something went wrong',
        au_component_failed: 'Component failed to load',

        // App header (account area)
        au_navigation_menu: 'Navigation Menu',
        au_repository: 'Repository',
        au_documentation: 'Documentation',
    },
    km: {
        au_password: 'ពាក្យសម្ងាត់',
        au_confirm_password: 'បញ្ជាក់ពាក្យសម្ងាត់',
        au_log_in: 'ចូល',
        au_log_in_lower: 'ចូល',
        au_log_out: 'ចាកចេញ',
        au_full_name: 'ឈ្មោះពេញ',

        au_confirm_title: 'បញ្ជាក់ពាក្យសម្ងាត់របស់អ្នក',
        au_confirm_desc: 'នេះជាផ្នែកសុវត្ថិភាព។ សូមបញ្ជាក់ពាក្យសម្ងាត់របស់អ្នក មុននឹងបន្ត។',

        au_forgot_password: 'ភ្លេចពាក្យសម្ងាត់',
        au_forgot_password_q: 'ភ្លេចពាក្យសម្ងាត់?',
        au_forgot_desc: 'បញ្ចូលអ៊ីមែលរបស់អ្នក ដើម្បីទទួលតំណកំណត់ពាក្យសម្ងាត់ឡើងវិញ',
        au_send_reset_link: 'ផ្ញើតំណកំណត់ពាក្យសម្ងាត់ឡើងវិញ',
        au_or_return_to: 'ឬ ត្រឡប់ទៅ',

        au_welcome_back: 'សូមស្វាគមន៍ការត្រឡប់មកវិញ',
        au_login_desc: 'ចូលគណនីរបស់អ្នក ដើម្បីបន្ត',
        au_login_title: 'ចូលគណនីរបស់អ្នក',
        au_login_card_desc: 'បញ្ចូលអ៊ីមែល និងពាក្យសម្ងាត់ខាងក្រោម ដើម្បីចូល',
        au_remember_me: 'ចងចាំខ្ញុំ',
        au_no_account: 'មិនទាន់មានគណនី?',
        au_sign_up: 'ចុះឈ្មោះ',

        au_join_title: 'ចូលរួមជាមួយយើងថ្ងៃនេះ',
        au_join_desc: 'បង្កើតគណនីរបស់អ្នក ដើម្បីចាប់ផ្តើម',
        au_create_account_title: 'បង្កើតគណនី',
        au_register_card_desc: 'បញ្ចូលព័ត៌មានរបស់អ្នកខាងក្រោម ដើម្បីបង្កើតគណនី',
        au_create_account: 'បង្កើតគណនី',
        au_have_account: 'មានគណនីរួចហើយ?',

        au_reset_password: 'កំណត់ពាក្យសម្ងាត់ឡើងវិញ',
        au_reset_desc: 'សូមបញ្ចូលពាក្យសម្ងាត់ថ្មីរបស់អ្នកខាងក្រោម',

        au_verify_email: 'ផ្ទៀងផ្ទាត់អ៊ីមែល',
        au_verify_desc: 'សូមផ្ទៀងផ្ទាត់អាសយដ្ឋានអ៊ីមែលរបស់អ្នក ដោយចុចលើតំណដែលយើងទើបតែផ្ញើទៅអ្នក។',
        au_email_verification: 'ការផ្ទៀងផ្ទាត់អ៊ីមែល',
        au_verification_sent: 'តំណផ្ទៀងផ្ទាត់ថ្មីត្រូវបានផ្ញើទៅអាសយដ្ឋានអ៊ីមែលដែលអ្នកបានផ្តល់ពេលចុះឈ្មោះ។',
        au_resend_verification: 'ផ្ញើអ៊ីមែលផ្ទៀងផ្ទាត់ម្តងទៀត',

        au_or_continue_with: 'ឬបន្តជាមួយ',

        au_login_required: 'តម្រូវឱ្យចូលគណនី',
        au_login_required_body: 'អ្នកត្រូវចូលគណនីដើម្បី{{action}}។ សូមចូលដើម្បីបន្ត។',
        au_action_continue: 'បន្ត',

        au_review_title: 'សរសេរការវាយតម្លៃសម្រាប់ {{name}}',
        au_rating_required: 'សូមជ្រើសរើសពិន្ទុ មុនពេលដាក់ស្នើការវាយតម្លៃ។',
        au_review_error_detail: 'មានបញ្ហាក្នុងការដាក់ស្នើការវាយតម្លៃ៖ {{errors}}',
        au_review_error: 'មានបញ្ហាក្នុងការដាក់ស្នើការវាយតម្លៃ។ សូមព្យាយាមម្តងទៀត។',
        au_stars_of_five_other: '{{count}} លើ 5 ផ្កាយ',
        au_rating_poor: 'ខ្សោយ',
        au_rating_fair: 'មធ្យម',
        au_rating_good: 'ល្អ',
        au_rating_very_good: 'ល្អណាស់',
        au_rating_excellent: 'ល្អឥតខ្ចោះ',
        au_your_review_optional: 'ការវាយតម្លៃរបស់អ្នក (មិនបង្ខំ)',
        au_review_placeholder: 'ប្រាប់អ្នកដទៃអំពីបទពិសោធន៍របស់អ្នកជាមួយហាងកង់នេះ...',
        au_submitting: 'កំពុងដាក់ស្នើ...',

        au_skip_to_content: 'រំលងទៅមាតិកា',
        au_nav_main: 'ម៉ឺនុយមេ',
        au_nav_mobile: 'ម៉ឺនុយទូរស័ព្ទ',
        au_breadcrumb: 'ផ្លូវរុករក',
        au_pagination: 'ការបែងចែកទំព័រ',
        au_previous: 'មុន',
        au_next: 'បន្ទាប់',

        au_click_learn_more: 'ចុចដើម្បីស្វែងយល់បន្ថែម',
        au_learn_more: 'ស្វែងយល់បន្ថែម',
        au_go_to_slide: 'ទៅស្លាយទី {{n}}',

        au_something_wrong: 'មានបញ្ហាកើតឡើង',
        au_component_failed: 'មិនអាចផ្ទុកផ្នែកនេះបានទេ',

        au_navigation_menu: 'ម៉ឺនុយរុករក',
        au_repository: 'ឃ្លាំងកូដ',
        au_documentation: 'ឯកសារ',
    },
};
export default dict;
