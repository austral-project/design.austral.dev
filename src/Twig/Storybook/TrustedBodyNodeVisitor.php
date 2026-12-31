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

use Storybook\Twig\Sandbox\Node\SafeBodyNode;
use Twig\Environment;
use Twig\Node\ModuleNode;
use Twig\Node\Node;
use Twig\NodeVisitor\NodeVisitorInterface;

/**
 * Trusted Body Node Visitor.
 *
 * Replaces the SafeBodyNode of sensiolabs/storybook-bundle (the body of a template of the application) by a
 * TrustedBodyNode, which leaves the counted sandbox sections of Twig 3.32.1. To remove when the bundle supports them.
 *
 * @author Matthieu Beurel <matthieu@austral.dev>
 */
final class TrustedBodyNodeVisitor implements NodeVisitorInterface
{
  /**
   * {@inheritDoc}
   */
  public function enterNode(Node $node, Environment $env): Node
  {
    return $node;
  }

  /**
   * {@inheritDoc}
   */
  public function leaveNode(Node $node, Environment $env): ?Node
  {
    if ($node instanceof ModuleNode && $node->hasNode('body') && $node->getNode('body') instanceof SafeBodyNode)
    {
      $body = $node->getNode('body');
      $node->setNode('body', new TrustedBodyNode($body));
    }

    return $node;
  }

  /**
   * {@inheritDoc}
   */
  public function getPriority(): int
  {
    // After the visitor of the bundle (priority 1), which wraps the body in a SafeBodyNode
    return 2;
  }
}
