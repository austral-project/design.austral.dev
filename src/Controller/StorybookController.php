<?php

/*
 * This file is part of the Austral Design Storybook package.
 *
 * (c) Austral <support@austral.dev>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

namespace App\Controller;

use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\ResponseHeaderBag;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\UX\TwigComponent\ComponentFactory;
use Symfony\UX\TwigComponent\ComponentRendererInterface;
use Twig\Environment;
use Twig\Error\LoaderError;
use Twig\Error\RuntimeError;
use Twig\Error\SyntaxError;

/**
 * Storybook Controller.
 *
 * Routes called by the stories of austral/design-bundle: rendering of a Twig component or of a page, and access to
 * the files of the build (public/build).
 *
 * @author Matthieu Beurel <matthieu@austral.dev>
 */
class StorybookController
{

  /**
   * Name of the pseudo component rendering a page in an iframe.
   *
   * @var string
   */
  public const string IFRAME_COMPONENT = 'Iframe';

  /**
   * Allowed page names: lowercase kebab-case folders and file, without extension (e.g. "admin/list").
   *
   * @var string
   */
  private const string PAGE_NAME_PATTERN = '#^[a-z0-9]+(?:-[a-z0-9]+)*(?:/[a-z0-9]+(?:-[a-z0-9]+)*)*$#';

  /**
   * __construct
   *
   * @param ComponentFactory $componentFactory
   * @param ComponentRendererInterface $componentRenderer
   * @param Environment $twig
   * @param string $publicPath
   * @param string $plausibleKey
   * @return void
   */
  public function __construct(
    private readonly ComponentFactory $componentFactory,
    private readonly ComponentRendererInterface $componentRenderer,
    private readonly Environment $twig,
    private readonly string $publicPath,
    private readonly string $plausibleKey = '',
  ) {
  }

  /**
   * renderComponent
   *
   * Renders a Twig component with the args of the story, sent in JSON ({"args": {...}}).
   *
   * @param string $component
   * @param Request $request
   * @return JsonResponse
   * @throws BadRequestHttpException
   * @throws NotFoundHttpException
   * @throws LoaderError
   * @throws RuntimeError
   * @throws SyntaxError
   */
  public function renderComponent(string $component, Request $request): JsonResponse
  {
    $parameters = $this->getArgs($request);
    if ($component === self::IFRAME_COMPONENT)
    {
      $html = $this->twig->render('storybook/iframe.html.twig', [
        'pageName' => $this->resolvePageName(str_replace('_', '/', (string) ($parameters['pageName'] ?? ''))),
      ]);
    }
    else
    {
      $html = $this->componentRenderer->render($this->componentFactory->create($component, $parameters));
    }
    return new JsonResponse(['html' => $html]);
  }

  /**
   * renderPage
   *
   * Renders a whole page: templates/storybook/pages/<pagename>.html.twig in templates/storybook/page.html.twig.
   *
   * @param string $pagename
   * @return Response
   * @throws NotFoundHttpException
   * @throws LoaderError
   * @throws RuntimeError
   * @throws SyntaxError
   */
  public function renderPage(string $pagename): Response
  {
    $pageName = $this->resolvePageName($pagename);
    return new Response($this->twig->render('storybook/page.html.twig', [
      'pageName' => $pageName,
      'template' => $this->getPageTemplate($pageName),
    ]));
  }

  /**
   * audience
   *
   * Returns the key of the script of Plausible, read by the interface of the Storybook (.storybook/audience.js), or
   * no content when the visits are not counted.
   *
   * @return Response
   */
  public function audience(): Response
  {
    return $this->plausibleKey === '' ? new Response(null, Response::HTTP_NO_CONTENT) : new JsonResponse(['key' => $this->plausibleKey]);
  }

  /**
   * source
   *
   * Returns a file of the build, displayed in the browser.
   *
   * @param string $file
   * @return BinaryFileResponse
   * @throws NotFoundHttpException
   */
  public function source(string $file): BinaryFileResponse
  {
    return $this->file($this->getBuildFile($file), $file, ResponseHeaderBag::DISPOSITION_INLINE);
  }

  /**
   * download
   *
   * Downloads a file of the build, or the whole build in a ZIP archive when the file is "zip".
   *
   * @param string $file
   * @return BinaryFileResponse
   * @throws NotFoundHttpException
   */
  public function download(string $file): BinaryFileResponse
  {
    if ($file !== 'zip')
    {
      return $this->file($this->getBuildFile($file), $file, ResponseHeaderBag::DISPOSITION_ATTACHMENT);
    }

    $buildPath = $this->getBuildPath();
    $zipPath = tempnam(sys_get_temp_dir(), 'austral-design-');
    $zip = new \ZipArchive();
    if ($zipPath === false || $zip->open($zipPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) !== true)
    {
      throw new NotFoundHttpException('The ZIP archive of the build cannot be created.');
    }
    $this->addFolderToZip($zip, $buildPath, basename($buildPath));
    $zip->close();

    return $this->file($zipPath, 'austral-design-build.zip', ResponseHeaderBag::DISPOSITION_ATTACHMENT)
      ->deleteFileAfterSend();
  }

  /**
   * getArgs
   *
   * Returns the args of the story sent in JSON, or an empty array.
   *
   * @param Request $request
   * @return array<string, mixed>
   * @throws BadRequestHttpException
   */
  private function getArgs(Request $request): array
  {
    if (!str_starts_with((string) $request->headers->get('Content-Type'), 'application/json'))
    {
      return [];
    }
    try
    {
      $data = $request->toArray();
    }
    catch (\Throwable $exception)
    {
      throw new BadRequestHttpException('Invalid JSON content.', $exception);
    }
    return is_array($data['args'] ?? null) ? $data['args'] : [];
  }

  /**
   * resolvePageName
   *
   * Checks the name of a page and that its template exists.
   *
   * @param string $pageName
   * @return string
   * @throws NotFoundHttpException
   */
  private function resolvePageName(string $pageName): string
  {
    if (preg_match(self::PAGE_NAME_PATTERN, $pageName) !== 1 || !$this->twig->getLoader()->exists($this->getPageTemplate($pageName)))
    {
      throw new NotFoundHttpException(sprintf('The page "%s" does not exist.', $pageName));
    }
    return $pageName;
  }

  /**
   * getPageTemplate
   *
   * @param string $pageName
   * @return string
   */
  private function getPageTemplate(string $pageName): string
  {
    return sprintf('storybook/pages/%s.html.twig', $pageName);
  }

  /**
   * getBuildPath
   *
   * @return string
   * @throws NotFoundHttpException
   */
  private function getBuildPath(): string
  {
    $buildPath = $this->publicPath.'/build';
    if (!is_dir($buildPath))
    {
      throw new NotFoundHttpException('The build does not exist: run "npm run build".');
    }
    return $buildPath;
  }

  /**
   * getBuildFile
   *
   * Returns the real path of a file of the build, found by its name in public/build/manifest.json (e.g. "app.css").
   *
   * @param string $file
   * @return string
   * @throws NotFoundHttpException
   */
  private function getBuildFile(string $file): string
  {
    $manifestPath = $this->getBuildPath().'/manifest.json';
    $manifest = is_file($manifestPath) ? json_decode((string) file_get_contents($manifestPath), true) : null;
    $publicFile = is_array($manifest) ? ($manifest['build/'.$file] ?? null) : null;
    if (!is_string($publicFile) || !is_file($this->publicPath.'/'.ltrim($publicFile, '/')))
    {
      throw new NotFoundHttpException(sprintf('The file "%s" is not in the build.', $file));
    }
    return $this->publicPath.'/'.ltrim($publicFile, '/');
  }

  /**
   * addFolderToZip
   *
   * @param \ZipArchive $zip
   * @param string $folderPath
   * @param string $zipFolderName
   * @return void
   */
  private function addFolderToZip(\ZipArchive $zip, string $folderPath, string $zipFolderName): void
  {
    $iterator = new \RecursiveIteratorIterator(
      new \RecursiveDirectoryIterator($folderPath, \FilesystemIterator::SKIP_DOTS),
      \RecursiveIteratorIterator::LEAVES_ONLY
    );
    /** @var \SplFileInfo $fileInfo */
    foreach ($iterator as $fileInfo)
    {
      $filePath = $fileInfo->getRealPath();
      if ($filePath === false)
      {
        continue;
      }
      $zip->addFile($filePath, $zipFolderName.'/'.substr($filePath, strlen($folderPath) + 1));
    }
  }

  /**
   * file
   *
   * @param string $file
   * @param string $fileName
   * @param string $disposition
   * @return BinaryFileResponse
   */
  private function file(string $file, string $fileName, string $disposition): BinaryFileResponse
  {
    $response = new BinaryFileResponse($file);
    $response->setContentDisposition($disposition, basename($fileName));
    return $response;
  }

}
