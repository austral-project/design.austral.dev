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

use Twig\Extension\AbstractExtension;

/**
 * Trusted Body Extension.
 *
 * Registers TrustedBodyNodeVisitor.
 *
 * @author Matthieu Beurel <matthieu@austral.dev>
 */
final class TrustedBodyExtension extends AbstractExtension
{
  /**
   * {@inheritDoc}
   */
  public function getNodeVisitors(): array
  {
    return [new TrustedBodyNodeVisitor()];
  }
}
