<?php

/**
 * This class defines the custom blueprint step blocks and their editor categories.
 *
 * @package visual-blueprint-builder
 */

namespace WP\Admin\VisualBlueprintBuilder;

defined('ABSPATH') || exit;

class BlueprintSteps
{
    /**
     * Construct that hooks into WordPress to initialize blueprint steps.
     */
    public function __construct()
    {
        add_action('init', [$this, 'register_blueprint_steps']);
        add_filter('block_categories_all', [$this, 'register_block_categories']);
    }

    /**
     * Editor categories used to group the blueprint step blocks.
     *
     * @param array $categories Existing block categories.
     * @return array
     */
    public function register_block_categories($categories)
    {
        $vbb_categories = [
            ['slug' => 'vbb-wp-developer', 'title' => __('WP Developer', 'visual-blueprint-builder')],
            ['slug' => 'vbb-logic-flow', 'title' => __('Logic & Flow', 'visual-blueprint-builder')],
            ['slug' => 'vbb-content', 'title' => __('Content', 'visual-blueprint-builder')],
            ['slug' => 'vbb-plugins-themes', 'title' => __('Plugins & Themes', 'visual-blueprint-builder')],
            ['slug' => 'vbb-users-settings', 'title' => __('Users & Settings', 'visual-blueprint-builder')],
            ['slug' => 'vbb-theme-dev', 'title' => __('Theme Development', 'visual-blueprint-builder')],
            ['slug' => 'vbb-code', 'title' => __('Code & Scripting', 'visual-blueprint-builder')],
            ['slug' => 'vbb-import-export', 'title' => __('Import & Export', 'visual-blueprint-builder')],
            ['slug' => 'vbb-admin-debug', 'title' => __('Admin & Debug', 'visual-blueprint-builder')],
            ['slug' => 'vbb-advanced', 'title' => __('Advanced', 'visual-blueprint-builder')],
        ];

        return array_merge($vbb_categories, $categories);
    }

    /**
     * Registers the blueprint step blocks from the build directory.
     */
    public function register_blueprint_steps()
    {
        $blueprint_steps = [
            'activate-plugin',
            'activate-theme',
            'add-client-role',
            'add-filter',
            'add-media',
            'add-page',
            'add-post',
            'add-product',
            'add-template',
            'add-template-part',
            'block-examples',
            'blueprint-extractor',
            'blueprint-recorder',
            'change-admin-color-scheme',
            'cp',
            'create-user',
            'custom-post-type',
            'debug',
            'define-site-url',
            'define-wp-config-const',
            'define-wp-config-consts',
            'delete-all-posts',
            'disable-welcome-guides',
            'do-action',
            'dont-login',
            'enable-intl',
            'enable-multisite',
            'enqueue-css',
            'enqueue-js',
            'fake-http-response',
            'generate-products',
            'git-plugin',
            'git-theme',
            'github-import-export-wxr',
            'github-plugin',
            'github-plugin-release',
            'github-theme',
            'http-api-consumer',
            'import-friend-feeds',
            'import-theme-starter-content',
            'import-wordpress-com-export',
            'import-wordpress-files',
            'import-wxr',
            'install-adminer',
            'install-ph-editor',
            'install-php-lite-admin',
            'install-plugin',
            'install-theme',
            'jetpack-offline-mode',
            'logic-if',
            'login',
            'mkdir',
            'mu-plugin',
            'mv',
            'remove-dashboard-widgets',
            'rename-default-category',
            'request',
            'reset-data',
            'rm',
            'rmdir',
            'run-php',
            'run-sql',
            'run-wp-cli-command',
            'run-wp-installation-wizard',
            'sample-content',
            'set-landing-page',
            'set-language',
            'set-site-language',
            'set-site-name',
            'set-site-option',
            'set-site-options',
            'set-tt4-homepage',
            'show-admin-notice',
            'site-health-import',
            'skip-woo-commerce-wizard',
            'unzip',
            'update-user-meta',
            'wp-cli',
            'write-file',
            'write-files',
        ];

        foreach ($blueprint_steps as $step) {
            register_block_type(VBB_PLUGIN_DIR . 'build/steps/' . $step);
        }
    }
}
