"use strict";

const { createCoreController } = require("@strapi/strapi").factories;

module.exports = createCoreController("api::product.product", ({ strapi }) => ({

    async list(ctx) {
        try {
            const { category } = ctx.query;

            const filters = {};

            if (category) {
                filters.category = {
                    id: category,
                };
            }

            const products = await strapi.entityService.findMany(
                "api::product.product",
                {
                    filters,
                    populate: {
                        image: true,
                        category: true,
                        seller: true,
                    },
                    sort: { createdAt: "desc" },
                }
            );

            ctx.body = {
                success: true,
                data: products,
            };

        } catch (error) {
            ctx.throw(500, error);
        }
    },
    async create(ctx) {
        try {
            const body = ctx.request.body
            const files = ctx.request.files

            if (!body || !body.data) {
                return ctx.badRequest("Missing \"data\" payload in the request body")
            }

            const parsed =
                typeof body.data === "string" ? JSON.parse(body.data) : body.data

            const product = await strapi.entityService.create(
                "api::product.product",
                {
                    data: {
                        ...parsed,
                        ownershipType: "AMAZON",
                        publishedAt: new Date(),
                    },
                }
            )

            const extractFile = (v) => {
                if (!v) return null
                if (Array.isArray(v) && v.length > 0) return v[0]
                if (typeof v === "object" && (v.filepath || v.path || v.size !== undefined)) return v
                return null
            }
            let imageFile = null
            if (files && typeof files === "object") {
                imageFile =
                    extractFile(files.image) ||
                    extractFile(files["files.image"]) ||
                    extractFile(files.files) ||
                    extractFile(files["image"]) ||
                    (Array.isArray(files) ? extractFile(files) : null)

                if (!imageFile) {
                    for (const k of Object.keys(files)) {
                        imageFile = extractFile(files[k])
                        if (imageFile) break
                    }
                }
            }
            if (!imageFile && body && body.image) {
                imageFile = extractFile(body.image)
            }

            if (imageFile) {
                try {
                    if (imageFile.path && !imageFile.filepath) {
                        imageFile.filepath = imageFile.path
                    }
                    if (!imageFile.originalFilename && imageFile.name) {
                        imageFile.originalFilename = imageFile.name
                    }
                    if (!imageFile.mimetype && imageFile.type) {
                        imageFile.mimetype = imageFile.type
                    }
                    if (!imageFile.filepath) {
                        throw new Error("File has no filepath - cannot upload")
                    }

                    const uploadedFiles = await strapi.plugin("upload").service("upload").upload({
                        data: {
                            refId: product.id,
                            ref: "api::product.product",
                            field: "image",
                        },
                        files: imageFile,
                    })

                    const uploadedFile = Array.isArray(uploadedFiles) ? uploadedFiles[0] : uploadedFiles
                    if (uploadedFile && uploadedFile.id) {
                        await strapi.entityService.update("api::product.product", product.id, {
                            data: { image: uploadedFile.id },
                        })
                    }
                } catch (uploadErr) {
                    console.error("[CREATE] Image upload failed:", uploadErr?.message || uploadErr, uploadErr?.stack)
                    throw uploadErr
                }
            }

            const populated = await strapi.entityService.findOne(
                "api::product.product",
                product.id,
                {
                    populate: ["image", "category", "seller"],
                }
            )

            ctx.body = { success: true, data: populated }
        } catch (err) {
            console.log(err)
            ctx.throw(500, err)
        }
    },
    async delete(ctx) {
        try {
            const { id } = ctx.params;

            await strapi.entityService.delete(
                "api::product.product",
                id
            );

            ctx.body = {
                success: true,
                message: "Product deleted successfully",
            };
        } catch (error) {
            ctx.throw(500, error);
        }
    },
    async update(ctx) {
        try {
            const { id } = ctx.params
            const body = ctx.request.body
            const files = ctx.request.files

            if (!body || !body.data) {
                return ctx.badRequest("Missing \"data\" payload in the request body")
            }

            const parsed =
                typeof body.data === "string"
                    ? JSON.parse(body.data)
                    : body.data

            await strapi.entityService.update(
                "api::product.product",
                id,
                {
                    data: {
                        ...parsed,
                    },
                }
            )

            const extractFile = (v) => {
                if (!v) return null
                if (Array.isArray(v) && v.length > 0) return v[0]
                if (typeof v === "object" && (v.filepath || v.path || v.size !== undefined)) return v
                return null
            }

            let imageFile = null
            if (files) {
                imageFile =
                    extractFile(files.image) ||
                    extractFile(files["files.image"]) ||
                    null
            }

            if (imageFile) {
                if (imageFile.path && !imageFile.filepath) {
                    imageFile.filepath = imageFile.path
                }

                await strapi.plugin("upload").service("upload").upload({
                    data: {
                        refId: id,
                        ref: "api::product.product",
                        field: "image",
                    },
                    files: imageFile,
                })
            }

            const updated = await strapi.entityService.findOne(
                "api::product.product",
                id,
                {
                    populate: ["image", "category", "seller"],
                }
            )

            ctx.body = {
                success: true,
                data: updated,
            }

        } catch (err) {
            console.log(err)
            ctx.throw(500, err)
        }
    }

}));