require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

Pod::Spec.new do |s|
  s.name         = "MaestraSdk"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.authors      = package["author"]
  s.license      = { :type => "Proprietary", :file => "LICENSE" }

  s.platforms    = { :ios => "15.0" }
  s.source       = { :git => "https://github.com/maestra-io/react-native-sdk.git", :tag => "#{s.version}" }

  s.source_files = "ios/**/*.{h,m,mm,swift}"

  # The Maestra iOS SDK ships through Swift Package Manager only from 4.0.0 on; spm_dependency is React Native's helper, which works from 0.87 on.
  spm_dependency(s,
    url: "https://github.com/maestra-io/ios-sdk.git",
    requirement: { kind: "upToNextMajorVersion", minimumVersion: "4.1.0" },
    products: ["Maestra"]
  )

  # Only this call defines RCT_NEW_ARCH_ENABLED for the pod, which MaestraEmbeddedBlockView.mm splits on.
  if respond_to?(:install_modules_dependencies, true)
    install_modules_dependencies(s)
  else
    s.dependency "React-Core"
  end
end
