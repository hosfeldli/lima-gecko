# Any copyright is dedicated to the Public Domain.
# http://creativecommons.org/publicdomain/zero/1.0/

import fluent.syntax.ast as FTL
from fluent.migrate.transforms import COPY_PATTERN, TransformPattern


class PLATFORM_VARIANT(TransformPattern):
    """Reuse the variant named `variant` of a translation that selects on
    PLATFORM(), or the default variant if it has none by that name. A
    translation without such a selector is reused as is."""

    def __init__(self, path, key, variant):
        super().__init__(path, key)
        self.variant = variant

    def visit_Pattern(self, node):
        node = super().visit_Pattern(node)
        if len(node.elements) != 1 or not isinstance(node.elements[0], FTL.Placeable):
            return node
        select = node.elements[0].expression
        if not isinstance(select, FTL.SelectExpression):
            return node
        for variant in select.variants:
            if getattr(variant.key, "name", None) == self.variant:
                return variant.value
        for variant in select.variants:
            if variant.default:
                return variant.value
        return node


def migrate(ctx):
    """Bug 2101316 - Show the settings shortcut in the toolbar button tooltip on all platforms, part {index}."""

    path = "browser/browser/browser.ftl"
    ctx.add_transforms(
        path,
        path,
        [
            FTL.Message(
                id=FTL.Identifier("toolbar-settings-button2"),
                attributes=[
                    FTL.Attribute(
                        FTL.Identifier("label"),
                        COPY_PATTERN(path, "toolbar-settings-button.label"),
                    ),
                    FTL.Attribute(
                        FTL.Identifier("tooltiptext"),
                        PLATFORM_VARIANT(
                            path, "toolbar-settings-button.tooltiptext", "macos"
                        ),
                    ),
                ],
            ),
            FTL.Message(
                id=FTL.Identifier("toolbar-settings-button-without-shortcut"),
                attributes=[
                    FTL.Attribute(
                        FTL.Identifier("label"),
                        COPY_PATTERN(path, "toolbar-settings-button.label"),
                    ),
                    FTL.Attribute(
                        FTL.Identifier("tooltiptext"),
                        PLATFORM_VARIANT(
                            path, "toolbar-settings-button.tooltiptext", "other"
                        ),
                    ),
                ],
            ),
        ],
    )
