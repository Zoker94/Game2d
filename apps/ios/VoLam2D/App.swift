import UIKit
import WebKit
import AVFoundation

// App iPhone/iPad: một WKWebView toàn màn hình mở game https://volam2d.com/play?app=ios (giống app Android).

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ app: UIApplication, didFinishLaunchingWithOptions opts: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // nhạc game vẫn phát khi máy bật chế độ im lặng
        try? AVAudioSession.sharedInstance().setCategory(.playback, options: [.mixWithOthers])
        UIApplication.shared.isIdleTimerDisabled = true   // không tắt màn hình khi đang chơi
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = GameViewController()
        w.backgroundColor = UIColor(red: 0.04, green: 0.03, blue: 0.06, alpha: 1)
        w.makeKeyAndVisible()
        window = w
        return true
    }
}

class GameViewController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    static let host = "volam2d.com"
    static let url = URL(string: "https://volam2d.com/play?app=ios")!
    // Google chặn đăng nhập trong WebView nhúng -> giả làm Safari để nút "Đăng nhập Google" hoạt động
    static let safariUA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1 VoLamApp/1 ios"

    var web: WKWebView!
    var popup: WKWebView?
    var popupHolder: UIViewController?

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.04, green: 0.03, blue: 0.06, alpha: 1)
        let cfg = WKWebViewConfiguration()
        cfg.allowsInlineMediaPlayback = true
        cfg.mediaTypesRequiringUserActionForPlayback = []
        cfg.websiteDataStore = .default()
        cfg.preferences.javaScriptCanOpenWindowsAutomatically = true
        web = WKWebView(frame: view.bounds, configuration: cfg)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.customUserAgent = Self.safariUA
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = view.backgroundColor
        web.scrollView.backgroundColor = view.backgroundColor
        web.scrollView.bounces = false
        web.scrollView.isScrollEnabled = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsBackForwardNavigationGestures = false
        view.addSubview(web)
        web.load(URLRequest(url: Self.url))
    }

    private func isGame(_ u: URL?) -> Bool {
        guard let h = u?.host else { return true }
        return h == Self.host || h.hasSuffix("." + Self.host)
    }

    private func isAuth(_ u: URL?) -> Bool {
        guard let h = u?.host else { return false }
        return h.hasSuffix("google.com") || h.hasSuffix("gstatic.com") || h.hasSuffix("googleusercontent.com") || h.hasSuffix("googleapis.com")
    }

    // link ngoài game (Zalo, cổng nạp...) mở bằng Safari / app tương ứng
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let u = a.request.url
        if let s = u?.scheme, s != "http" && s != "https" && s != "about" && s != "blob" && s != "data" {
            if let u = u { UIApplication.shared.open(u) }
            return decisionHandler(.cancel)
        }
        if a.targetFrame?.isMainFrame == true && !isGame(u) && !isAuth(u) && w === web {
            if let u = u { UIApplication.shared.open(u) }
            return decisionHandler(.cancel)
        }
        decisionHandler(.allow)
    }

    // window.open: cửa sổ đăng nhập Google mở trong app (giữ liên kết với trang game), link khác mở Safari
    func webView(_ w: WKWebView, createWebViewWith cfg: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? {
        let u = a.request.url
        if u != nil && u!.absoluteString != "about:blank" && !isAuth(u) && !isGame(u) {
            UIApplication.shared.open(u!)
            return nil
        }
        closePopup()
        let p = WKWebView(frame: view.bounds, configuration: cfg)
        p.customUserAgent = Self.safariUA
        p.navigationDelegate = self
        p.uiDelegate = self
        let vc = UIViewController()
        vc.view = p
        vc.modalPresentationStyle = .pageSheet
        let nav = UINavigationController(rootViewController: vc)
        vc.navigationItem.leftBarButtonItem = UIBarButtonItem(title: "Đóng", style: .done, target: self, action: #selector(closePopup))
        popup = p
        popupHolder = nav
        present(nav, animated: true)
        return p
    }

    func webViewDidClose(_ w: WKWebView) { if w === popup { closePopup() } }

    @objc func closePopup() {
        popupHolder?.dismiss(animated: true)
        popup = nil
        popupHolder = nil
    }

    // hộp thoại alert / confirm / prompt của trang
    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = UIAlertController(title: nil, message: m, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        top().present(a, animated: true)
    }

    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = UIAlertController(title: nil, message: m, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "Huỷ", style: .cancel) { _ in completionHandler(false) })
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        top().present(a, animated: true)
    }

    func webView(_ w: WKWebView, runJavaScriptTextInputPanelWithPrompt p: String, defaultText d: String?, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        let a = UIAlertController(title: nil, message: p, preferredStyle: .alert)
        a.addTextField { $0.text = d }
        a.addAction(UIAlertAction(title: "Huỷ", style: .cancel) { _ in completionHandler(nil) })
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(a.textFields?.first?.text) })
        top().present(a, animated: true)
    }

    private func top() -> UIViewController { presentedViewController ?? self }

    // mất mạng -> trang báo lỗi có nút thử lại
    func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { offline(w, e) }
    func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { offline(w, e) }

    private func offline(_ w: WKWebView, _ e: Error) {
        guard w === web else { return }
        if (e as NSError).code == NSURLErrorCancelled { return }
        let html = """
        <html><head><meta name='viewport' content='width=device-width,initial-scale=1'></head>
        <body style='margin:0;background:#140a06;color:#f5e6c8;font-family:-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center'>
        <div><h2 style='color:#ffd36a'>Mất kết nối</h2><p>Kiểm tra mạng rồi bấm thử lại.</p>
        <a href='\(Self.url.absoluteString)' style='display:inline-block;padding:12px 28px;background:#e8b048;color:#2a0e02;border-radius:8px;text-decoration:none;font-weight:bold'>Thử lại</a></div></body></html>
        """
        web.loadHTMLString(html, baseURL: URL(string: "https://" + Self.host + "/"))
    }

    // trang trắng khi iOS giết tiến trình web (thiếu RAM) -> tải lại
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { if w === web { web.load(URLRequest(url: Self.url)) } }
}
