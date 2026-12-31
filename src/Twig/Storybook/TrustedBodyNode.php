<?php

/*
 * This file is part of the Austral Design Storybook package.
 *
 * (c) Austral <support@austral.dev>
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 */

namespace App\Twig\Storybook;

use Twig\Compiler;
use Twig\Node\BodyNode;

/**
 * Trusted Body Node.
 *
 * Body of a template of the application (a file) rendered inside a story: the story is rendered in a
 * {% sandbox %} section, counted by Twig since 3.32.1, so disableSandbox() of sensiolabs/storybook-bundle 0.1.2
 * (its SafeBodyNode) no longer leaves it. The sections opened are left before the body and entered again after it,
 * also when the body throws.
 *
 * @author Matthieu Beurel <matthieu@austral.dev>
 */
final class TrustedBodyNode extends BodyNode
{
  /**
   * Maximum number of nested sandbox sections left: a guard, a story opens one.
   */
  public const int MAX_DEPTH = 32;

  /**
   * TrustedBodyNode constructor
   *
   * @param BodyNode $body
   */
  public function __construct(BodyNode $body)
  {
    parent::__construct($body->nodes, $body->attributes, $body->lineno, $body->tag);
  }

  /**
   * compile
   *
   * @param Compiler $compiler
   *
   * @return void
   */
  public function compile(Compiler $compiler): void
  {
    $compiler
      ->addDebugInfo($this)
      ->write("\$__storybookChecker = \$this->env->getExtension('\\Twig\\Extension\\SandboxExtension')->getChecker();\n")
      ->write("\$__storybookDepth = 0;\n")
      ->write("while (\$__storybookChecker->isSandboxed() && \$__storybookDepth < ".self::MAX_DEPTH.") {\n")
      ->indent()
        ->write("\$__storybookChecker->leaveSandbox();\n")
        ->write("++\$__storybookDepth;\n")
      ->outdent()
      ->write("}\n")
      ->write("try {\n")
      ->indent();
    parent::compile($compiler);
    $compiler
      ->outdent()
      ->write("} finally {\n")
      ->indent()
        ->write("for (\$__storybookIndex = 0; \$__storybookIndex < \$__storybookDepth; ++\$__storybookIndex) {\n")
        ->indent()
          ->write("\$__storybookChecker->enterSandbox();\n")
        ->outdent()
        ->write("}\n")
      ->outdent()
      ->write("}\n");
  }
}
